import os
import secrets
from datetime import timedelta
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils import timezone

from exchanges.models import Exchange
from help_requests.models import HelpRequest
from notifications.services import notify
from offers.models import Offer
from profiles.models import Location, Profile
from reviews.models import Report, Review
from skills.models import Category, Skill, UserSkill
from wallet.services import (
    ensure_wallet,
    execute_exchange_transfer,
    grant_sponsorship_credits,
    grant_starter_bonus,
)

User = get_user_model()


class Command(BaseCommand):
    help = "Seeds realistic Tashkent community data for BIR SOAT platform"

    def handle(self, *args, **options):
        if User.objects.filter(email="madina@birsoat.uz").exists():
            self.stdout.write(self.style.WARNING("BIR SOAT seed data already exists. Skipping."))
            return

        sample_password = os.getenv("SEED_DEMO_PASSWORD") or secrets.token_urlsafe(18)

        # 1. Locations (Tashkent districts & mahallas with GPS coordinates)
        locations_data = [
            ("Toshkent shahri", "Chilonzor tumani", "Novza mahallasi", 41.2858, 69.2036),
            ("Toshkent shahri", "Yunusobod tumani", "Bodomzor mahallasi", 41.3645, 69.2876),
            ("Toshkent shahri", "Mirzo Ulug'bek tumani", "Buyuk Ipak Yo'li", 41.3264, 69.3428),
            ("Toshkent shahri", "Yakkasaroy tumani", "Shota Rustaveli", 41.2815, 69.2564),
            ("Toshkent shahri", "Shayxontohur tumani", "Chorsu", 41.3248, 69.2367),
            ("Toshkent shahri", "Mirobod tumani", "Oybek", 41.2943, 69.2794),
            ("Toshkent shahri", "Olmazor tumani", "Beruniy", 41.3452, 69.2124),
            ("Toshkent shahri", "Uchtepa tumani", "Farhod", 41.2925, 69.1712),
            ("Toshkent shahri", "Yashnobod tumani", "Tuzel", 41.2966, 69.3435),
            ("Toshkent shahri", "Sergeli tumani", "Yangi Sergeli", 41.2194, 69.2227),
            ("Toshkent shahri", "Bektemir tumani", "Rohat", 41.2248, 69.3364),
            ("Toshkent shahri", "Yangihayot tumani", "Choshtepa", 41.2015, 69.1932),
        ]
        locations = {}
        for region, district, hood, lat, lng in locations_data:
            loc, _ = Location.objects.get_or_create(
                region=region,
                district=district,
                neighborhood=hood,
                defaults={"latitude": lat, "longitude": lng},
            )
            locations[district] = loc

        # 2. Categories (Trilingual UZ / RU / EN)
        categories_data = [
            ("Ta'lim va repetitorlik", "Образование и репетиторство", "Education & Tutoring", "book"),
            ("IT va raqamli yordam", "IT и цифровая помощь", "IT & Digital Help", "code"),
            ("Tillar almashinuvi", "Языковой обмен", "Language Exchange", "languages"),
            ("Uy-ro'zg'or va ta'mirlash", "Дом и мелкий ремонт", "Home & Repairs", "wrench"),
            ("Dizayn va ijod", "Дизайн и творчество", "Design & Creativity", "palette"),
            ("Biznes va yuridik maslahat", "Бизнес и правовые советы", "Business & Legal Advice", "briefcase"),
            ("Oilaga va keksalarga yordam", "Помощь семье и пожилым", "Family & Elderly Care", "heart"),
            ("Sport va sog'lom turmush", "Спорт и здоровый образ жизни", "Sports & Wellness", "activity"),
        ]
        categories = {}
        for uz, ru, en, icon in categories_data:
            cat, _ = Category.objects.get_or_create(
                name_uz=uz, defaults={"name_ru": ru, "name_en": en, "icon": icon}
            )
            categories[en] = cat

        # 3. Skills
        skills_data = [
            ("Education & Tutoring", "Matematika repetitorligi", "Репетиторство по математике", "Math Tutoring"),
            ("Education & Tutoring", "Fizika va kimyo", "Физика и химия", "Physics & Chemistry"),
            ("Education & Tutoring", "IELTS tayyorgarlik", "Подготовка к IELTS", "IELTS Preparation"),
            ("IT & Digital Help", "Python va Django dasturlash", "Программирование Python и Django", "Python & Django"),
            ("IT & Digital Help", "Kompyuter va dastur sozlash", "Настройка ПК и программ", "PC & Software Setup"),
            ("IT & Digital Help", "Excel va ofis dasturlari", "Excel и офисные программы", "Excel & Office Tools"),
            ("Language Exchange", "Ingliz tili suhbat klubi", "Разговорный английский", "English Conversation"),
            ("Language Exchange", "Rus tili amaliyoti", "Практика русского языка", "Russian Practice"),
            ("Language Exchange", "O'zbek tili xorijliklar uchun", "Узбекский для иностранцев", "Uzbek for Foreigners"),
            ("Home & Repairs", "Mayda elektr ishlari", "Мелкий электроремонт", "Basic Electrical Repair"),
            ("Home & Repairs", "Mebel yig'ish va ta'mirlash", "Сборка и ремонт мебели", "Furniture Assembly"),
            ("Home & Repairs", "Bog'dorchilik va gul parvarishi", "Садоводство и уход за цветами", "Gardening & Plant Care"),
            ("Design & Creativity", "Figma va UI/UX dizayn", "Figma и UI/UX дизайн", "Figma & UI/UX Design"),
            ("Design & Creativity", "Foto va video montaj", "Фото и видеомонтаж", "Photo & Video Editing"),
            ("Business & Legal Advice", "Rezyume va karyera maslahati", "Резюме и карьерные советы", "CV & Career Mentoring"),
            ("Business & Legal Advice", "Kichik biznes hisob-kitobi", "Учет для малого бизнеса", "Small Business Accounting"),
            ("Family & Elderly Care", "Keksalarga raqamli xizmatlar (MyGov)", "Цифровые услуги для пожилых", "Digital Gov Help for Seniors"),
            ("Family & Elderly Care", "Bozorlik va yetkazib berishda ko'mak", "Помощь с покупками", "Grocery Assistance"),
            ("Sports & Wellness", "Ertalabki yugurish va mashqlar", "Утренний бег и фитнес", "Morning Run & Fitness"),
            ("Sports & Wellness", "Shaxmat o'rgatish", "Обучение шахматам", "Chess Coaching"),
        ]
        skills = {}
        for cat_en, uz, ru, en in skills_data:
            sk, _ = Skill.objects.get_or_create(
                category=categories[cat_en],
                name_uz=uz,
                defaults={"name_ru": ru, "name_en": en},
            )
            skills[en] = sk

        # 4. Users & Profiles
        users_spec = [
            {
                "email": "admin@birsoat.uz",
                "phone": "+998901000001",
                "password": sample_password,
                "role": User.Role.VERIFIED_USER,
                "full_name": "Rayxona Karimova",
                "bio": "BIR SOAT platformasi asoschisi va hamjamiyat koordinatori. Toshkentda o'zaro yordam madaniyatini rivojlantiramiz.",
                "district": "Mirzo Ulug'bek tumani",
                "lang": "uz",
                "verified": True,
                "skills": [("CV & Career Mentoring", "expert"), ("English Conversation", "expert")],
                "extra_sponsorship": 120,
            },
            {
                "email": "aziz@birsoat.uz",
                "phone": "+998901112233",
                "password": sample_password,
                "role": User.Role.VERIFIED_USER,
                "full_name": "Azizbek Toshmatov",
                "bio": "Senior Python/Django dasturchi. Talabalarga dasturlash, Git va karyera bo'yicha mamnuniyat bilan yordam beraman.",
                "district": "Chilonzor tumani",
                "lang": "uz",
                "verified": True,
                "skills": [("Python & Django", "expert"), ("PC & Software Setup", "expert")],
                "extra_sponsorship": 60,
            },
            {
                "email": "madina@birsoat.uz",
                "phone": "+998902223344",
                "password": sample_password,
                "role": User.Role.VERIFIED_USER,
                "full_name": "Madina Abdullayeva",
                "bio": "Ingliz tili o'qituvchisi (IELTS 8.0) va Figma dizayner. Suhbat amaliyoti va prezentatsiyalar tayyorlashda yordam beraman.",
                "district": "Yunusobod tumani",
                "lang": "uz",
                "verified": True,
                "skills": [("IELTS Preparation", "expert"), ("English Conversation", "expert"), ("Figma & UI/UX Design", "intermediate")],
                "extra_sponsorship": 60,
            },
            {
                "email": "jasur@birsoat.uz",
                "phone": "+998903334455",
                "password": sample_password,
                "role": User.Role.USER,
                "full_name": "Jasur Rahimov",
                "bio": "TATU 3-kurs talabasi. Kompyuterlarni tozalash, Windows/Office sozlash va keksalarga MyGov xizmatlarida ko'maklashaman.",
                "district": "Chilonzor tumani",
                "lang": "uz",
                "verified": False,
                "skills": [("PC & Software Setup", "intermediate"), ("Digital Gov Help for Seniors", "expert")],
                "extra_sponsorship": 0,
            },
            {
                "email": "dilnoza@birsoat.uz",
                "phone": "+998904445566",
                "password": sample_password,
                "role": User.Role.VERIFIED_USER,
                "full_name": "Dilnoza Sobirova",
                "bio": "Matematika o'qituvchisi va uy bekasi. Maktab o'quvchilari uchun matematika va gul parvarishi bo'yicha maslahatlar beraman.",
                "district": "Yakkasaroy tumani",
                "lang": "ru",
                "verified": True,
                "skills": [("Math Tutoring", "expert"), ("Gardening & Plant Care", "expert")],
                "extra_sponsorship": 60,
            },
            {
                "email": "rustam@birsoat.uz",
                "phone": "+998905556677",
                "password": sample_password,
                "role": User.Role.VERIFIED_USER,
                "full_name": "Rustam Qodirov",
                "bio": "Nafaqadagi muhandis va shaxmat ustasi. Uy mebellarini yig'ish, mayda ta'mirlash va bolalarga shaxmat o'rgataman.",
                "district": "Shayxontohur tumani",
                "lang": "uz",
                "verified": True,
                "skills": [("Furniture Assembly", "expert"), ("Chess Coaching", "expert"), ("Basic Electrical Repair", "intermediate")],
                "extra_sponsorship": 60,
            },
            {
                "email": "elena@birsoat.uz",
                "phone": "+998906667788",
                "password": sample_password,
                "role": User.Role.VERIFIED_USER,
                "full_name": "Elena Petrova",
                "bio": "UX-дизайнер и преподаватель русского языка. Помогаю с оформлением портфолио, Figma и разговорным русским.",
                "district": "Mirobod tumani",
                "lang": "ru",
                "verified": True,
                "skills": [("Figma & UI/UX Design", "expert"), ("Russian Practice", "expert")],
                "extra_sponsorship": 60,
            },
            {
                "email": "sardor@birsoat.uz",
                "phone": "+998907778899",
                "password": sample_password,
                "role": User.Role.USER,
                "full_name": "Sardorbek Nurmatov",
                "bio": "Moliyaviy tahlilchi va havaskor yuguruvchi. Excel jadvallar, kichik biznes hisoboti va ertalabki mashqlarda yordam beraman.",
                "district": "Olmazor tumani",
                "lang": "uz",
                "verified": False,
                "skills": [("Excel & Office Tools", "expert"), ("Small Business Accounting", "intermediate"), ("Morning Run & Fitness", "intermediate")],
                "extra_sponsorship": 0,
            },
        ]

        created_users = {}
        for spec in users_spec:
            user = User.objects.create_user(
                email=spec["email"],
                phone=spec["phone"],
                password=spec["password"],
                role=spec["role"],
                is_email_verified=spec["verified"],
                is_staff=False,
                is_superuser=False,
            )
            Profile.objects.create(
                user=user,
                full_name=spec["full_name"],
                bio=spec["bio"],
                location=locations[spec["district"]],
                preferred_language=spec["lang"],
                is_verified=spec["verified"],
            )
            grant_starter_bonus(user, 60)
            if spec["extra_sponsorship"] > 0:
                grant_sponsorship_credits(
                    user,
                    spec["extra_sponsorship"],
                    note="Toshkent pilot hamjamiyati faol ishtirokchisi bonusi",
                )
            for sk_en, prof in spec["skills"]:
                UserSkill.objects.create(user=user, skill=skills[sk_en], proficiency=prof)
            created_users[spec["email"]] = user

        # 5. Offers (12 realistic offers across Tashkent)
        offers_spec = [
            (
                "aziz@birsoat.uz",
                "IT & Digital Help",
                "Chilonzor tumani",
                "Python va Django bo'yicha 1 soatlik mentorlik va kod tahlili",
                "Boshlang'ich dasturchilar va talabalar uchun Django REST API, ma'lumotlar bazasi arxitekturasi va GitHub loyihasini tartibga solishda amaliy yordam beraman.",
                60,
                "both",
                "Dushanba–Juma 19:00–21:00, Shanba 11:00–15:00",
            ),
            (
                "madina@birsoat.uz",
                "Language Exchange",
                "Yunusobod tumani",
                "IELTS Speaking & Ingliz tili jonli suhbat amaliyoti",
                "1 soat davomida faqat ingliz tilida erkin suhbatlashamiz, talaffuz va grammatik xatolaringiz bo'yicha aniq tavsiyalar beraman.",
                60,
                "online",
                "Seshanba, Payshanba 18:30–20:30",
            ),
            (
                "jasur@birsoat.uz",
                "Family & Elderly Care",
                "Chilonzor tumani",
                "Keksalarga MyGov, kommunal to'lovlar va telefon sozlashda ko'mak",
                "Ota-onalarimiz va nafaqaxo'rlarga smartfon, Telegram, MyGov.uz orqali ariza topshirish hamda xavfsiz foydalanishni sabr bilan o'rgataman.",
                45,
                "offline",
                "Chilonzor va Novza atrofida, har kuni 15:00–19:00",
            ),
            (
                "dilnoza@birsoat.uz",
                "Education & Tutoring",
                "Yakkasaroy tumani",
                "7–11-sinf o'quvchilari uchun matematika va algebra darsi",
                "Murakkab mavzularni sodda tushuntiraman, uy vazifalari va imtihon testlariga tayyorlanishda yordam beraman.",
                60,
                "both",
                "Dushanba, Chorshanba, Juma 16:00–19:00",
            ),
            (
                "rustam@birsoat.uz",
                "Home & Repairs",
                "Shayxontohur tumani",
                "Mebel yig'ish, eshik ilmoqlari va mayda uy ta'mirlash ishlari",
                "Asboblarim o'zimda bor. Shkaf, stol yig'ish, rozetka yoki kran kabi kichik uy yumushlarida qo'shnilarga yordam beraman.",
                90,
                "offline",
                "Shanba–Yakshanba 10:00–17:00",
            ),
            (
                "rustam@birsoat.uz",
                "Sports & Wellness",
                "Shayxontohur tumani",
                "Boshlang'ich va o'rta daraja uchun shaxmat darsi",
                "Shaxmat strategiyasi, debyutlar va mantiqiy fikrlashni Chorsu bog'ida yoki onlayn tarzda o'rgataman.",
                60,
                "both",
                "Har kuni kechki 17:00–19:00",
            ),
            (
                "elena@birsoat.uz",
                "Design & Creativity",
                "Mirobod tumani",
                "Figma asoslari va veb-sayt maketini tahlil qilish (UI/UX)",
                "Figma maketingizni birga ko'rib chiqamiz, tipografika, to'r va moslashuvchanlikni yaxshilaymiz. Yangi boshlovchi dizaynerlar va talabalar uchun mos.",
                60,
                "online",
                "Dushanba–Payshanba 19:00–21:00",
            ),
            (
                "elena@birsoat.uz",
                "Language Exchange",
                "Mirobod tumani",
                "Rus tili so'zlashuv amaliyoti (ish va kundalik muloqot)",
                "Qo'rquvsiz rus tilida gapirishni mashq qilamiz. Ish suhbati va kundalik muloqot uchun foydali iboralar.",
                45,
                "both",
                "Chorshanba, Shanba 14:00–18:00",
            ),
            (
                "sardor@birsoat.uz",
                "IT & Digital Help",
                "Olmazor tumani",
                "Excel formulalari, Pivot jadvallar va moliyaviy jadval tuzish",
                "Ishda yoki o'qishda kerak bo'ladigan Excel avtomatlashtirish, VLOOKUP/XLOOKUP va grafiklar yasashni 1 soatda o'rgataman.",
                60,
                "online",
                "Dushanba–Juma 20:00–22:00",
            ),
            (
                "admin@birsoat.uz",
                "Business & Legal Advice",
                "Mirzo Ulug'bek tumani",
                "Kuchli Rezyume (CV) tayyorlash va ish suhbatiga tayyorgarlik",
                "Xalqaro va mahalliy kompaniyalar uchun zamonaviy rezyume tuzamiz, LinkedIn profilini yaxshilaymiz va savollarga tayyorlanamiz.",
                60,
                "online",
                "Seshanba, Juma 18:00–20:00",
            ),
            (
                "jasur@birsoat.uz",
                "IT & Digital Help",
                "Chilonzor tumani",
                "Noutbukni tezlashtirish, viruslardan tozalash va dastur o'rnatish",
                "Sekin ishlayotgan kompyuteringizni optimallashtiraman, kerakli o'quv dasturlarini bepul ochiq manbali muqobillari bilan sozlab beraman.",
                60,
                "offline",
                "Shanba–Yakshanba 12:00–18:00",
            ),
            (
                "dilnoza@birsoat.uz",
                "Home & Repairs",
                "Yakkasaroy tumani",
                "Uy gullari parvarishi va ko'chirib o'tqazish bo'yicha maslahat",
                "Xona o'simliklari so'lib qolayotgan bo'lsa, to'g'ri tuproq, yorug'lik va sug'orish tartibini birga tanlaymiz.",
                30,
                "both",
                "Payshanba, Yakshanba 11:00–15:00",
            ),
        ]

        created_offers = []
        for email, cat_en, dist, title, desc, dur, mode, avail in offers_spec:
            off = Offer.objects.create(
                user=created_users[email],
                category=categories[cat_en],
                location=locations[dist],
                title=title,
                description=desc,
                duration_minutes=dur,
                service_mode=mode,
                available_times=avail,
                status=Offer.Status.ACTIVE,
            )
            created_offers.append(off)

        # 6. Completed Exchanges with atomic transactions + Reviews
        now = timezone.now()

        # Exchange 1: Aziz helped Jasur with Python (60 min) - COMPLETED
        req1 = HelpRequest.objects.create(
            offer=created_offers[0],
            requester=created_users["jasur@birsoat.uz"],
            provider=created_users["aziz@birsoat.uz"],
            scheduled_at=now - timedelta(days=3),
            status=HelpRequest.Status.ACCEPTED,
            message="Django REST Framework bo'yicha diplom ishimda savollarim bor edi.",
        )
        ex1 = Exchange.objects.create(
            request=req1,
            provider=created_users["aziz@birsoat.uz"],
            receiver=created_users["jasur@birsoat.uz"],
            actual_minutes=60,
            provider_confirmed=True,
            receiver_confirmed=True,
            status=Exchange.Status.IN_PROGRESS,
        )
        execute_exchange_transfer(ex1)
        Review.objects.create(
            exchange=ex1,
            reviewer=created_users["jasur@birsoat.uz"],
            reviewee=created_users["aziz@birsoat.uz"],
            rating=5,
            comment="Ajoyib mentor! 1 soat ichida barcha xatolarimni tushuntirib berdi va arxitekturani to'g'riladik.",
        )
        Review.objects.create(
            exchange=ex1,
            reviewer=created_users["aziz@birsoat.uz"],
            reviewee=created_users["jasur@birsoat.uz"],
            rating=5,
            comment="Juda tirishqoq va tayyorlanib kelgan talaba. Omad tilayman!",
        )

        # Exchange 2: Jasur helped Rustam with MyGov/phone (45 min) - COMPLETED
        req2 = HelpRequest.objects.create(
            offer=created_offers[2],
            requester=created_users["rustam@birsoat.uz"],
            provider=created_users["jasur@birsoat.uz"],
            scheduled_at=now - timedelta(days=1),
            status=HelpRequest.Status.ACCEPTED,
            message="MyGov orqali nafaqa ma'lumotnomasini olishda yordam kerak edi.",
        )
        ex2 = Exchange.objects.create(
            request=req2,
            provider=created_users["jasur@birsoat.uz"],
            receiver=created_users["rustam@birsoat.uz"],
            actual_minutes=45,
            provider_confirmed=True,
            receiver_confirmed=True,
            status=Exchange.Status.IN_PROGRESS,
        )
        execute_exchange_transfer(ex2)
        Review.objects.create(
            exchange=ex2,
            reviewer=created_users["rustam@birsoat.uz"],
            reviewee=created_users["jasur@birsoat.uz"],
            rating=5,
            comment="Baraka topsin! Juda sabr bilan hamma narsani tushuntirib, telefonimni ham sozlab berdi.",
        )

        # Exchange 3: Madina helped Sardor with English (60 min) - COMPLETED
        req3 = HelpRequest.objects.create(
            offer=created_offers[1],
            requester=created_users["sardor@birsoat.uz"],
            provider=created_users["madina@birsoat.uz"],
            scheduled_at=now - timedelta(days=2),
            status=HelpRequest.Status.ACCEPTED,
            message="Ish suhbatiga ingliz tilida tayyorlanmoqchiman.",
        )
        ex3 = Exchange.objects.create(
            request=req3,
            provider=created_users["madina@birsoat.uz"],
            receiver=created_users["sardor@birsoat.uz"],
            actual_minutes=60,
            provider_confirmed=True,
            receiver_confirmed=True,
            status=Exchange.Status.IN_PROGRESS,
        )
        execute_exchange_transfer(ex3)
        Review.objects.create(
            exchange=ex3,
            reviewer=created_users["sardor@birsoat.uz"],
            reviewee=created_users["madina@birsoat.uz"],
            rating=5,
            comment="Juda foydali suhbat bo'ldi! Ish suhbatida o'zimni ancha ishonchli his qildim.",
        )

        # 7. Active In-Progress Exchange (for instant dual-confirmation demo!)
        req4 = HelpRequest.objects.create(
            offer=created_offers[6],  # Elena Figma
            requester=created_users["madina@birsoat.uz"],
            provider=created_users["elena@birsoat.uz"],
            scheduled_at=now + timedelta(hours=4),
            status=HelpRequest.Status.ACCEPTED,
            message="Salom Elena! Yangi dars prezentatsiyam dizaynini Figma'da ko'rib chiqishda yordam bera olasizmi?",
        )
        Exchange.objects.create(
            request=req4,
            provider=created_users["elena@birsoat.uz"],
            receiver=created_users["madina@birsoat.uz"],
            actual_minutes=60,
            provider_confirmed=True,  # Provider already confirmed so Madina can click confirm & see atomic credit transfer!
            receiver_confirmed=False,
            status=Exchange.Status.IN_PROGRESS,
        )

        # 8. Pending Request (for instant accept/reject demo!)
        HelpRequest.objects.create(
            offer=created_offers[0],  # Aziz Python
            requester=created_users["madina@birsoat.uz"],
            provider=created_users["aziz@birsoat.uz"],
            scheduled_at=now + timedelta(days=1, hours=2),
            status=HelpRequest.Status.PENDING,
            message="Assalomu alaykum Azizbek! Talabalarim uchun kichik test saytini Django'da qanday boshlashni maslahatlashmoqchi edim.",
        )

        # 9. Sample open report for Admin Moderation Panel demo
        Report.objects.create(
            reporter=created_users["dilnoza@birsoat.uz"],
            reported_user=created_users["sardor@birsoat.uz"],
            offer=created_offers[8],
            reason="E'lon tavsifida uchrashuv vaqtini biroz aniqroq ko'rsatish kerak (sinov shikoyati).",
            status=Report.Status.OPEN,
        )

        notify(
            created_users["aziz@birsoat.uz"],
            "Yangi yordam so'rovi!",
            "Madina Abdullayeva sizning Python va Django mentorlik taklifingizga so'rov yubordi.",
        )

        self.stdout.write(
            self.style.SUCCESS("BIR SOAT seed data created successfully (12 locations, 8 categories, 20 skills, 8 users, 12 offers, 4 exchanges).")
        )
