import os
from sqlmodel import create_engine, Session

# When run locally via docker-compose, postgresql is at host `database`
# If we run uvicorn locally without docker, it relies on localhost
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://app_user:app_password@localhost:5432/app_db")
# Using plain database url because sqlmodel uses psycopg2 with `postgresql://`
engine = create_engine(DATABASE_URL, echo=True)

def get_session():
    with Session(engine) as session:
        yield session
