from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

User = get_user_model()


class SignupSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ("id", "username", "email", "password", "role")
        extra_kwargs = {"role": {"required": False}}

    def validate_password(self, value: str) -> str:
        validate_password(value)
        return value

    def validate_role(self, value: str) -> str:
        # Prevent self-assigning admin role via public signup.
        if value == "admin":
            raise serializers.ValidationError("Admin role cannot be selected.")
        return value

    def create(self, validated_data):
        password = validated_data.pop("password")
        validated_data.setdefault("role", "user")
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "username", "email", "role", "first_name", "last_name", "bio")
        read_only_fields = ("id", "username", "email", "role")

