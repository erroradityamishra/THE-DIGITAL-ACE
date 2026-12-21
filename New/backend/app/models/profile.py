from __future__ import annotations

from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


Goal = Literal['data_analyst', 'web_developer']
Level = Literal['beginner', 'intermediate', 'advanced']
Format = Literal['video', 'article', 'course', 'interactive', 'any']
Language = Literal['en', 'hi']
Budget = Literal['free_only', 'free_or_paid']


class PreferenceInput(BaseModel):
    model_config = ConfigDict(extra='forbid')

    goal: Goal
    current_level: Level
    known_skills: list[str] = Field(default_factory=list)
    weekly_hours: int = Field(ge=1, le=40)
    format: Format
    language: Language
    budget: Budget


class PreferenceRecord(BaseModel):
    model_config = ConfigDict(extra='ignore')

    id: UUID
    profile_id: UUID
    goal: Goal
    current_level: Level
    known_skills: list[str]
    weekly_hours: int
    format: Format
    language: Language
    budget: Budget


class ProfileRecord(BaseModel):
    model_config = ConfigDict(extra='ignore')

    id: UUID
    auth_user_id: UUID
    display_name: str | None = None
    course: str | None = None


class ProfileOptions(BaseModel):
    goals: list[str]
    levels: list[str]
    formats: list[str]
    languages: list[str]
    budgets: list[str]
    skills_by_goal: dict[str, list[str]]


class ProfileResponse(BaseModel):
    profile: ProfileRecord | None
    preferences: PreferenceRecord | None
    options: ProfileOptions
