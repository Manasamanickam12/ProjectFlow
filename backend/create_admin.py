
from app.core.database import SessionLocal
from app.models.user import User

db = SessionLocal()

try:
    user = db.query(User).filter(
        User.email == "developer@example.com"
    ).first()

    if user is None:
        print("User not found. Register the user first.")
    else:
        user.role = "admin"
        db.commit()

        print("Admin role assigned successfully!")
        print("Name:", user.full_name)
        print("Role:", user.role)

except Exception as error:
    db.rollback()
    print("Error:", error)

finally:
    db.close()
