from pydantic import BaseModel

class AromiRequest(BaseModel):
    message: str