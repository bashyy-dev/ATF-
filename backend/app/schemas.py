from pydantic import BaseModel, ConfigDict


class Credentials(BaseModel):
    email: str = ""
    password: str = ""


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
