from pydantic import BaseModel, ConfigDict


class Credentials(BaseModel):
    name: str = ""
    email: str = ""
    password: str = ""


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str


class ListCreate(BaseModel):
    name: str = ""


class ItemCreate(BaseModel):
    text: str = ""


class ItemUpdate(BaseModel):
    text: str | None = None
    done: bool | None = None


class ItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    text: str
    done: bool
    list_id: int


class ListOut(BaseModel):
    id: int
    name: str
    open_count: int
    done_count: int


class ListDetail(ListOut):
    items: list[ItemOut]
