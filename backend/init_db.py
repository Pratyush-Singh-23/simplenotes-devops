from database import engine
from models.base import Base
from models import note  # noqa: F401


def initialize_database():
    Base.metadata.create_all(bind=engine)