from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models.profile import Goal, Level


Confidence = Literal['low', 'medium', 'high']


class MentorContext(BaseModel):
    model_config = ConfigDict(extra='forbid')

    goal: Goal | None = None
    current_level: Level | None = None
    known_skills: list[str] = Field(default_factory=list, max_length=20)

    @field_validator('known_skills')
    @classmethod
    def validate_known_skills(cls, values: list[str]) -> list[str]:
        if any(not value.strip() or len(value) > 64 for value in values):
            raise ValueError('known skills must be non-empty and at most 64 characters')
        return values


class MentorChatRequest(BaseModel):
    model_config = ConfigDict(extra='forbid')

    message: str = Field(min_length=1, max_length=1000)
    context: MentorContext | None = None

    @field_validator('message')
    @classmethod
    def validate_message(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError('message must not be blank')
        return value


class MentorGeneration(BaseModel):
    model_config = ConfigDict(extra='forbid')

    answer: str = Field(min_length=1, max_length=4000)
    source_ids: list[str] = Field(min_length=1, max_length=5)
    confidence: Confidence

    @field_validator('answer')
    @classmethod
    def validate_answer(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError('answer must not be blank')
        return value


class MentorSource(BaseModel):
    id: str
    title: str
    provider: str
    url: str


class MentorChatResponse(BaseModel):
    answer: str
    sources: list[MentorSource]
    confidence: Confidence
