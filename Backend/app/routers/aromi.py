import requests
from fastapi import APIRouter, HTTPException
from app.schemas.aromi import AromiRequest

router = APIRouter()

N8N_WEBHOOK = "https://jaithraaddepalli.app.n8n.cloud/webhook/aromi_chat"


@router.post("/aromi")
def aromi_chat(data: AromiRequest):
    try:
        # Send message to n8n AI workflow
        response = requests.post(
            N8N_WEBHOOK,
            json={"message": data.message},
            timeout=30
        )

        # If n8n returns JSON
        try:
            return response.json()

        # If n8n returns plain text
        except:
            return {
                "reply": response.text
            }

    except requests.exceptions.RequestException as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error communicating with AI service: {str(e)}"
        )