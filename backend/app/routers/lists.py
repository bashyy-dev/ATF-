from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_user
from app.models import TodoList, User
from app.schemas import ListCreate, ListDetail, ListOut

router = APIRouter(prefix="/api/lists", tags=["lists"])


def clean_name(raw: str) -> str:
    name = raw.strip()
    if not name:
        raise HTTPException(status_code=400, detail="List name is required")
    if len(name) > 100:
        raise HTTPException(status_code=400, detail="List name is too long (max 100)")
    return name


def get_owned_list(db: Session, list_id: int, user: User) -> TodoList:
    todo_list = db.scalar(
        select(TodoList).where(TodoList.id == list_id, TodoList.user_id == user.id)
    )
    if todo_list is None:
        raise HTTPException(status_code=404, detail="List not found")
    return todo_list


def summary(todo_list: TodoList) -> dict:
    return {
        "id": todo_list.id,
        "name": todo_list.name,
        "open_count": sum(1 for item in todo_list.items if not item.done),
        "done_count": sum(1 for item in todo_list.items if item.done),
    }


@router.get("", response_model=list[ListOut])
def get_lists(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    lists = db.scalars(
        select(TodoList).where(TodoList.user_id == user.id).order_by(TodoList.id)
    ).all()
    return [summary(item) for item in lists]


@router.post("", response_model=ListOut, status_code=status.HTTP_201_CREATED)
def create_list(
    data: ListCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    todo_list = TodoList(name=clean_name(data.name), user_id=user.id)
    db.add(todo_list)
    db.commit()
    db.refresh(todo_list)
    return summary(todo_list)


@router.get("/{list_id}", response_model=ListDetail)
def get_list(
    list_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    todo_list = get_owned_list(db, list_id, user)
    return {**summary(todo_list), "items": todo_list.items}


@router.patch("/{list_id}", response_model=ListOut)
def rename_list(
    list_id: int,
    data: ListCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    todo_list = get_owned_list(db, list_id, user)
    todo_list.name = clean_name(data.name)
    db.commit()
    db.refresh(todo_list)
    return summary(todo_list)


@router.delete("/{list_id}")
def delete_list(
    list_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    todo_list = get_owned_list(db, list_id, user)
    db.delete(todo_list)
    db.commit()
    return {"ok": True}
