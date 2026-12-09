"""Import every mapped class so Alembic can discover the complete schema."""
from app.models.organization import AgentProfile, Branch, Lender, User
from app.models.portfolio import Borrower, Episode, LoanAccount, RecoveryCase
from app.models.activity import AuditLog, BorrowerNote, CaseAssignment, FieldVisit, RiskAssessment
from app.models.finance import Payment, PromiseToPay

__all__ = [
    "AgentProfile", "AuditLog", "Borrower", "BorrowerNote", "Branch", "CaseAssignment",
    "Episode", "FieldVisit", "Lender", "LoanAccount", "Payment", "PromiseToPay",
    "RecoveryCase", "RiskAssessment", "User",
]
