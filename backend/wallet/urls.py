from django.urls import path
from .views import (
    AdminTransactionListView,
    GiftCreditsView,
    MyWalletView,
    RequestSponsorshipView,
)

urlpatterns = [
    path("", MyWalletView.as_view(), name="my-wallet"),
    path("gift/", GiftCreditsView.as_view(), name="wallet-gift"),
    path("sponsorship/", RequestSponsorshipView.as_view(), name="wallet-sponsorship"),
    path("admin/transactions/", AdminTransactionListView.as_view(), name="admin-transactions"),
]
