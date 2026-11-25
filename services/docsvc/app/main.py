from fastapi import FastAPI

app = FastAPI(title="Document Service", version="0.1.0")


@app.get("/health")
def health():
    return {"status": "healthy", "service": "docsvc"}
