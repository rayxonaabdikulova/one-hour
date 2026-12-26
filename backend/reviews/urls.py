from django.urls import path
from .views import (
    AdminReportListView,
    AdminReportUpdateView,
    ReportCreateView,
    ReviewListCreateView,
)

urlpatterns = [
    path("", ReviewListCreateView.as_view(), name="review-list-create"),
    path("reports/", ReportCreateView.as_view(), name="report-create"),
    path("admin/reports/", AdminReportListView.as_view(), name="admin-report-list"),
    path("admin/reports/<int:pk>/status/", AdminReportUpdateView.as_view(), name="admin-report-update"),
]
