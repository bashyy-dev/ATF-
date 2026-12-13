from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_user
from app.models import Item, TodoList, User
from app.routers.lists import get_owned_list
from app.schemas import ItemCreate, ItemOut, ItemUpdate

router = APIRouter(prefix="/api", tags=["items"])


def clean_text(raw: str) -> str:
    text = raw.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Item text is required")
    if len(text) > 500:
        raise HTTPException(status_code=400, detail="Item text is too long (max 500)")
    return text


def get_owned_item(db: Session, item_id: int, user: User) -> Item:
    item = db.scalar(
        select(Item)
        .join(TodoList, Item.list_id == TodoList.id)
        .where(Item.id == item_id, TodoList.user_id == user.id)
    )
    if item is None:
        raise HTTPException(status_code=404, detail="Item not found")
    return item


@router.post(
    "/lists/{list_id}/items", response_model=ItemOut, status_code=status.HTTP_201_CREATED
)
def add_item(
    list_id: int,
    data: ItemCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    todo_list = get_owned_list(db, list_id, user)
    item = Item(text=clean_text(data.text), list_id=todo_list.id)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.patch("/items/{item_id}", response_model=ItemOut)
def update_item(
    item_id: int,
    data: ItemUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    item = get_owned_item(db, item_id, user)
    if data.text is not None:
        item.text = clean_text(data.text)
    if data.done is not None:
        item.done = data.done
    db.commit()
    db.refresh(item)
    return item


@router.delete("/items/{item_id}")
def delete_item(
    item_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    item = get_owned_item(db, item_id, user)
    db.delete(item)
    db.commit()
    return {"ok": True}
