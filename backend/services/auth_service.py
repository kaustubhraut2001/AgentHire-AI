from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from models.user import User
from repositories.user_repository import UserRepository
from schemas.user import UserCreate, UserUpdate
from utils.security import hash_password, verify_password, create_access_token
from utils.logger import app_logger


class AuthService:
    def __init__(self, db: Session):
        self.repo = UserRepository(db)

    def register(self, data: UserCreate) -> User:
        if self.repo.exists_by_email(data.email):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered",
            )
        user = User(
            email=data.email,
            hashed_password=hash_password(data.password),
            full_name=data.full_name,
            preferred_titles=[],
            preferred_locations=[],
            skills=[],
        )
        user = self.repo.create(user)
        app_logger.info(f"New user registered: {user.email}")
        return user

    def login(self, email: str, password: str) -> dict:
        user = self.repo.get_by_email(email)
        if not user or not verify_password(password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password",
            )
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Account is deactivated",
            )
        token = create_access_token({"sub": str(user.id), "email": user.email})
        app_logger.info(f"User logged in: {user.email}")
        return {"access_token": token, "token_type": "bearer", "user": user}

    def update_profile(self, user: User, data: UserUpdate) -> User:
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(user, field, value)
        return self.repo.update(user)
