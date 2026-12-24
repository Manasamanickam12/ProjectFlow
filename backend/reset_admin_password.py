from getpass import getpass

from app.core.database import SessionLocal
from app.models.user import User
from app.services.auth_service import hash_password

db = SessionLocal()

try:
    email = input("Enter admin email: ")
    new_password = getpass("Enter new password: ")

    user = db.query(User).filter(
        User.email == email
    ).first()

    if not user:
        print("User not found!")
    elif user.role != "admin":
        print("This account is not an admin!")
    else:
        user.hashed_password = hash_password(new_password)
        db.commit()
        print("Admin password reset successfully!")

finally:
    db.close()