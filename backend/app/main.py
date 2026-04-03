import os
import traceback

try:
    from fastapi import FastAPI, Request
    from fastapi.responses import JSONResponse
    from fastapi.middleware.cors import CORSMiddleware
    from contextlib import asynccontextmanager
    from sqlmodel import SQLModel
    from app.database import engine
    from app.models.user import User # ensures registry loading
    from app.api import users, stickers

    from sqlalchemy import text

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        try:
            SQLModel.metadata.create_all(engine)
        except Exception as e:
            with open("/app/crash.txt", "a") as f:
                f.write(f"LIFESPAN CRASH:\n{traceback.format_exc()}\n")
        yield

    app = FastAPI(title="App Creators Backend", lifespan=lifespan)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(users.router)
    app.include_router(stickers.router)

    @app.get("/")
    def read_root():
        return {"message": "Welcome to the App Creators API"}

except Exception as e:
    with open("/app/crash.txt", "w") as f:
        f.write(traceback.format_exc())
    raise e

