from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import routes

app = FastAPI(title="CommerceOS Intelligence API")

# Configure CORS so your React Vite app can make fetch requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Prefix the routes so the fetch URLs line up correctly
app.include_router(routes.router, prefix="/api")

@app.get("/")
def read_root():
    return {"status": "CommerceOS API is running"}