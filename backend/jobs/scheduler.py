from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from utils.logger import app_logger

scheduler = BackgroundScheduler()


def fetch_jobs_for_all_users():
    """Daily job: fetch jobs for all active users based on their preferences."""
    app_logger.info("Starting scheduled job fetch for all users...")
    try:
        from database.connection import SessionLocal
        from models.user import User
        from services.job_service import JobService

        db = SessionLocal()
        try:
            users = db.query(User).filter(User.is_active == True).all()
            app_logger.info(f"Fetching jobs for {len(users)} users")
            total_stored = 0
            for user in users:
                try:
                    svc = JobService(db)
                    count = svc.fetch_for_user(user)
                    total_stored += count
                except Exception as e:
                    app_logger.error(f"Job fetch failed for user {user.id}: {e}")
            app_logger.info(f"Scheduled fetch complete. Stored {total_stored} new jobs.")
        finally:
            db.close()
    except Exception as e:
        app_logger.error(f"Scheduled job fetch error: {e}")


def start_scheduler():
    if not scheduler.running:
        # Run daily at 6 AM
        scheduler.add_job(
            fetch_jobs_for_all_users,
            trigger=CronTrigger(hour=6, minute=0),
            id="daily_job_fetch",
            replace_existing=True,
            misfire_grace_time=3600,
        )
        scheduler.start()
        app_logger.info("APScheduler started - daily job fetch at 06:00")


def stop_scheduler():
    if scheduler.running:
        scheduler.shutdown()
        app_logger.info("APScheduler stopped")
