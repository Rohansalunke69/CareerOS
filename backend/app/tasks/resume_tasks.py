"""
CareerOS — Resume Background Tasks
"""
from app.tasks.celery_app import celery_app


@celery_app.task(bind=True, max_retries=3, default_retry_delay=30)
def parse_resume_task(self, resume_id: int):
    """Background task to parse a resume file and update the database."""
    import asyncio
    from sqlalchemy import select
    from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
    from app.core.config import settings
    from app.models.resume import Resume, ResumeStatus
    from app.utils.resume_parser import parse_resume_file

    async def _parse():
        engine = create_async_engine(settings.DATABASE_URL, echo=False)
        session_factory = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

        async with session_factory() as session:
            result = await session.execute(select(Resume).where(Resume.id == resume_id))
            resume = result.scalar_one_or_none()

            if not resume:
                return

            try:
                resume.status = ResumeStatus.PARSING
                await session.commit()

                parsed = parse_resume_file(resume.file_path)

                resume.ats_score = parsed["ats_score"]
                resume.parsed_skills = parsed["skills"]
                resume.parsed_experience = parsed["experience"]
                resume.parsed_education = parsed["education"]
                resume.parsed_summary = parsed["summary"]
                resume.section_scores = parsed["section_scores"]
                resume.improvements = parsed["improvements"]
                resume.status = ResumeStatus.PARSED

                await session.commit()
            except Exception as e:
                resume.status = ResumeStatus.FAILED
                await session.commit()
                raise self.retry(exc=e)
            finally:
                await engine.dispose()

    asyncio.run(_parse())
