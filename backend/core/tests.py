from datetime import timedelta
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from django.utils import timezone
from rest_framework.test import APITestCase

from accounts.models import User
from exchanges.models import Exchange
from offers.models import Offer
from profiles.models import Location
from skills.models import Category
from wallet.models import TimeWallet, Transaction


@override_settings(DEBUG=True)
class BirSoatFullFlowTests(APITestCase):
    def setUp(self):
        self.location = Location.objects.create(
            region="Toshkent shahri",
            district="Chilonzor tumani",
            neighborhood="Novza",
            latitude=41.2858,
            longitude=69.2036,
        )
        self.category = Category.objects.create(
            name_uz="IT va raqamli yordam",
            name_ru="IT и цифровая помощь",
            name_en="IT & Digital Help",
            icon="code",
        )

    def _register(self, email, phone, full_name, password="Password123!"):
        res = self.client.post(
            "/api/auth/register/",
            {
                "email": email,
                "phone": phone,
                "password": password,
                "full_name": full_name,
                "location_id": self.location.id,
                "preferred_language": "uz",
                "is_adult_confirmed": True,
            },
            format="json",
        )
        self.assertEqual(res.status_code, 201, res.data)
        return res.data

    def _auth(self, token):
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

    def test_registration_starter_bonus_and_adult_check(self):
        # Minor must be blocked
        bad = self.client.post(
            "/api/auth/register/",
            {
                "email": "minor@birsoat.uz",
                "phone": "+998900001111",
                "password": "Password123!",
                "full_name": "Yosh Foydalanuvchi",
                "is_adult_confirmed": False,
            },
            format="json",
        )
        self.assertEqual(bad.status_code, 400)

        # Valid registration gives 60 min starter credit
        data = self._register("ali@birsoat.uz", "+998901234567", "Ali Valiyev")
        self.assertEqual(data["user"]["balance_minutes"], 60)
        self.assertEqual(
            Transaction.objects.filter(
                to_wallet__user_id=data["user"]["id"],
                transaction_type=Transaction.TransactionType.STARTER_BONUS,
            ).count(),
            1,
        )

    def test_email_verification_and_password_reset(self):
        data = self._register("verify@birsoat.uz", "+998901119988", "Verify User")
        self._auth(data["access"])

        # Request email verification code
        req = self.client.post("/api/auth/verify-email/request/", {}, format="json")
        self.assertEqual(req.status_code, 200)
        code = req.data["dev_code"]

        # Confirm email
        conf = self.client.post("/api/auth/verify-email/confirm/", {"code": code}, format="json")
        self.assertEqual(conf.status_code, 200)
        self.assertTrue(conf.data["is_email_verified"])

        # Password reset flow (anonymous)
        self.client.credentials()
        pr_req = self.client.post(
            "/api/auth/password-reset/request/",
            {"identifier": "verify@birsoat.uz"},
            format="json",
        )
        self.assertEqual(pr_req.status_code, 200)
        reset_code = pr_req.data["dev_code"]

        pr_conf = self.client.post(
            "/api/auth/password-reset/confirm/",
            {
                "identifier": "verify@birsoat.uz",
                "code": reset_code,
                "new_password": "NewPassword999!",
            },
            format="json",
        )
        self.assertEqual(pr_conf.status_code, 200)

        # Login with new password works
        login_res = self.client.post(
            "/api/auth/login/",
            {"identifier": "verify@birsoat.uz", "password": "NewPassword999!"},
            format="json",
        )
        self.assertEqual(login_res.status_code, 200)

    def test_avatar_upload_validation(self):
        data = self._register("avatar@birsoat.uz", "+998904443322", "Avatar User")
        self._auth(data["access"])

        # Reject invalid extension
        bad_file = SimpleUploadedFile("virus.exe", b"not an image", content_type="application/octet-stream")
        res_bad = self.client.post("/api/profiles/me/avatar/", {"avatar": bad_file}, format="multipart")
        self.assertEqual(res_bad.status_code, 400)

        # Accept valid png
        png_bytes = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR"
        good_file = SimpleUploadedFile("photo.png", png_bytes, content_type="image/png")
        res_ok = self.client.post("/api/profiles/me/avatar/", {"avatar": good_file}, format="multipart")
        self.assertEqual(res_ok.status_code, 200)
        self.assertIn("/media/avatars/", res_ok.data["avatar"])

    def test_dual_confirmation_atomic_transfer_and_idempotency(self):
        provider = self._register("helper@birsoat.uz", "+998901110001", "Helper One")
        receiver = self._register("seeker@birsoat.uz", "+998901110002", "Seeker Two")

        # Provider creates offer (60 min)
        self._auth(provider["access"])
        offer_res = self.client.post(
            "/api/offers/",
            {
                "category": self.category.id,
                "location": self.location.id,
                "title": "Django yordam",
                "description": "1 soatlik mentorlik",
                "duration_minutes": 60,
                "service_mode": "online",
            },
            format="json",
        )
        self.assertEqual(offer_res.status_code, 201)
        offer_id = offer_res.data["id"]

        # Receiver cannot edit provider's offer
        self._auth(receiver["access"])
        forbidden = self.client.patch(f"/api/offers/{offer_id}/", {"title": "Hacked"}, format="json")
        self.assertEqual(forbidden.status_code, 403)

        # Receiver sends help request
        req_res = self.client.post(
            "/api/requests/",
            {
                "offer": offer_id,
                "scheduled_at": (timezone.now() + timedelta(days=1)).isoformat(),
                "message": "Iltimos yordam bering",
            },
            format="json",
        )
        self.assertEqual(req_res.status_code, 201)
        req_id = req_res.data["id"]

        # Provider accepts request -> creates Exchange
        self._auth(provider["access"])
        acc = self.client.post(f"/api/requests/{req_id}/accept/", {}, format="json")
        self.assertEqual(acc.status_code, 200)
        ex_id = acc.data["exchange_id"]
        self.assertIsNotNone(ex_id)

        # Cannot review before exchange completed
        early_rev = self.client.post(
            "/api/reviews/",
            {"exchange": ex_id, "rating": 5, "comment": "Erta baho"},
            format="json",
        )
        self.assertEqual(early_rev.status_code, 400)

        # Provider confirms -> STILL in_progress, balances unchanged (60 / 60)
        c1 = self.client.post(f"/api/exchanges/{ex_id}/confirm/", {}, format="json")
        self.assertEqual(c1.status_code, 200)
        self.assertEqual(c1.data["status"], "in_progress")
        self.assertEqual(TimeWallet.objects.get(user_id=provider["user"]["id"]).balance_minutes, 60)
        self.assertEqual(TimeWallet.objects.get(user_id=receiver["user"]["id"]).balance_minutes, 60)

        # Receiver confirms -> COMPLETED + atomic credit transfer (120 / 0)
        self._auth(receiver["access"])
        c2 = self.client.post(f"/api/exchanges/{ex_id}/confirm/", {}, format="json")
        self.assertEqual(c2.status_code, 200)
        self.assertEqual(c2.data["status"], "completed")
        self.assertEqual(TimeWallet.objects.get(user_id=provider["user"]["id"]).balance_minutes, 120)
        self.assertEqual(TimeWallet.objects.get(user_id=receiver["user"]["id"]).balance_minutes, 0)

        # Calling confirm again must be idempotent (balances stay 120 / 0!)
        c3 = self.client.post(f"/api/exchanges/{ex_id}/confirm/", {}, format="json")
        self.assertEqual(c3.status_code, 200)
        self.assertEqual(TimeWallet.objects.get(user_id=provider["user"]["id"]).balance_minutes, 120)
        self.assertEqual(TimeWallet.objects.get(user_id=receiver["user"]["id"]).balance_minutes, 0)
        self.assertEqual(Transaction.objects.filter(exchange_id=ex_id).count(), 1)

        # Now review succeeds
        rev = self.client.post(
            "/api/reviews/",
            {"exchange": ex_id, "rating": 5, "comment": "A'lo yordam!"},
            format="json",
        )
        self.assertEqual(rev.status_code, 201)

        # Receiver now has 0 minutes -> can claim sponsorship credit (+60 min)
        spons = self.client.post("/api/wallet/sponsorship/", {"reason": "Yordam uchun"}, format="json")
        self.assertEqual(spons.status_code, 201)
        self.assertEqual(TimeWallet.objects.get(user_id=receiver["user"]["id"]).balance_minutes, 60)

    def test_gift_credits_and_self_gift_blocked(self):
        u1 = self._register("giver@birsoat.uz", "+998902220001", "Giver")
        u2 = self._register("taker@birsoat.uz", "+998902220002", "Taker")

        self._auth(u1["access"])
        # Self gift blocked
        self_gift = self.client.post(
            "/api/wallet/gift/",
            {"recipient": "giver@birsoat.uz", "amount_minutes": 30},
            format="json",
        )
        self.assertEqual(self_gift.status_code, 400)

        # Valid gift transfers 30 min
        ok = self.client.post(
            "/api/wallet/gift/",
            {"recipient": "taker@birsoat.uz", "amount_minutes": 30, "note": "Rahmat"},
            format="json",
        )
        self.assertEqual(ok.status_code, 201)
        self.assertEqual(TimeWallet.objects.get(user_id=u1["user"]["id"]).balance_minutes, 30)
        self.assertEqual(TimeWallet.objects.get(user_id=u2["user"]["id"]).balance_minutes, 90)

    def test_public_profile_hides_private_contact_and_balance(self):
        data = self._register("public@birsoat.uz", "+998909990011", "Public User")
        res = self.client.get(f"/api/auth/users/{data['user']['id']}/")
        self.assertEqual(res.status_code, 200)
        self.assertNotIn("email", res.data)
        self.assertNotIn("phone", res.data)
        self.assertNotIn("balance_minutes", res.data)

        offer_user = self.client.get("/api/offers/")
        self.assertEqual(offer_user.status_code, 200)

    def test_register_cannot_create_admin_and_only_admin_opens_panel(self):
        created = self.client.post(
            "/api/auth/register/",
            {
                "email": "member@birsoat.uz",
                "phone": "+998909990022",
                "password": "Password123!",
                "full_name": "Oddiy Azo",
                "location_id": self.location.id,
                "preferred_language": "uz",
                "is_adult_confirmed": True,
                "role": "admin",
            },
            format="json",
        )
        self.assertEqual(created.status_code, 201, created.data)
        self.assertEqual(created.data["user"]["role"], "user")

        self._auth(created.data["access"])
        denied = self.client.get("/api/auth/admin/stats/")
        self.assertEqual(denied.status_code, 403)

        admin = User.objects.create_superuser(
            email="owner@birsoat.uz",
            phone="+998909990033",
            password="OwnerPass123!",
        )
        login = self.client.post(
            "/api/auth/login/",
            {"identifier": "owner@birsoat.uz", "password": "OwnerPass123!"},
            format="json",
        )
        self.assertEqual(login.status_code, 200)
        self.assertEqual(login.data["user"]["role"], "admin")
        self._auth(login.data["access"])
        stats = self.client.get("/api/auth/admin/stats/")
        self.assertEqual(stats.status_code, 200)
        self.assertTrue(admin.is_superuser)
