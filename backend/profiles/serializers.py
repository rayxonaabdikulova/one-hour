from rest_framework import serializers
from .models import Location, Profile


class LocationSerializer(serializers.ModelSerializer):
    label = serializers.SerializerMethodField()
    offers_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Location
        fields = ("id", "region", "district", "neighborhood", "latitude", "longitude", "label", "offers_count")

    def get_label(self, obj):
        if obj.neighborhood:
            return f"{obj.district}, {obj.neighborhood}"
        return obj.district


class ProfileSerializer(serializers.ModelSerializer):
    location_detail = LocationSerializer(source="location", read_only=True)

    class Meta:
        model = Profile
        fields = (
            "id",
            "full_name",
            "bio",
            "avatar",
            "location",
            "location_detail",
            "preferred_language",
            "is_verified",
        )
        read_only_fields = ("is_verified",)
