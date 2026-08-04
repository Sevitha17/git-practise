import os
import time

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from sqlalchemy.exc import OperationalError

DB_USER = os.getenv("DB_USER", "appuser")
DB_PASSWORD = os.getenv("DB_PASSWORD", "apppassword")
DB_HOST = os.getenv("DB_HOST", "db")
DB_PORT = os.getenv("DB_PORT", "3306")
DB_NAME = os.getenv("DB_NAME", "appdb")

DATABASE_URL = (
    f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
)

engine = create_engine(DATABASE_URL, pool_pre_ping=True, pool_recycle=280)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def wait_for_db(max_retries: int = 30, delay_seconds: int = 2) -> None:
    """Retry connecting to MySQL until it's ready.

    Useful because the MySQL container can take a few seconds to accept
    connections after it reports as 'started' in docker-compose.
    """
    for attempt in range(1, max_retries + 1):
        try:
            with engine.connect() as conn:
                conn.execute("SELECT 1")
            print("Database connection established.")
            return
        except OperationalError:
            print(f"Database not ready (attempt {attempt}/{max_retries}), retrying...")
            time.sleep(delay_seconds)
    raise RuntimeError("Could not connect to the database after multiple retries.")


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
