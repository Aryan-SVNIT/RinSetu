"""foundation schema

Revision: 02c_0001
Revises: initial migration
"""
from alembic import op
import sqlalchemy as sa


revision = '02c_0001'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table('lenders',
        sa.Column('code', sa.String(), nullable=False),
        sa.Column('name', sa.String(), nullable=False),
        sa.Column('active', sa.Boolean(create_constraint=True), nullable=False),
        sa.Column('id', sa.String(), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('code')
    )
    op.create_table('borrowers',
        sa.Column('borrower_ref', sa.String(), nullable=False),
        sa.Column('name', sa.String(), nullable=False),
        sa.Column('contact_ref', sa.String(), nullable=True),
        sa.Column('city', sa.String(), nullable=True),
        sa.Column('state', sa.String(), nullable=True),
        sa.Column('pin_code', sa.String(), nullable=True),
        sa.Column('created_at', sa.String(27), nullable=False),
        sa.Column('lender_id', sa.String(), nullable=False),
        sa.Column('id', sa.String(), nullable=False),
        sa.CheckConstraint("length(pin_code) = 6 AND pin_code NOT GLOB '*[^0-9]*'", name='ck_pin'),
        sa.ForeignKeyConstraint(['lender_id'], ['lenders.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('lender_id', 'borrower_ref'),
        sa.UniqueConstraint('lender_id', 'id')
    )
    op.create_table('branches',
        sa.Column('code', sa.String(), nullable=False),
        sa.Column('name', sa.String(), nullable=False),
        sa.Column('city', sa.String(), nullable=False),
        sa.Column('state', sa.String(), nullable=False),
        sa.Column('active', sa.Boolean(create_constraint=True), nullable=False),
        sa.Column('lender_id', sa.String(), nullable=False),
        sa.Column('id', sa.String(), nullable=False),
        sa.ForeignKeyConstraint(['lender_id'], ['lenders.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('lender_id', 'code'),
        sa.UniqueConstraint('lender_id', 'id')
    )
    with op.batch_alter_table('branches', schema=None) as batch_op:
        batch_op.create_index('ix_branches_region', ['state', 'city'], unique=False)

    op.create_table('loan_accounts',
        sa.Column('account_ref', sa.String(), nullable=False),
        sa.Column('borrower_id', sa.String(), nullable=False),
        sa.Column('branch_id', sa.String(), nullable=False),
        sa.Column('loan_type', sa.String(), nullable=False),
        sa.Column('principal_paise', sa.BigInteger(), nullable=False),
        sa.Column('emi_paise', sa.BigInteger(), nullable=False),
        sa.Column('currency', sa.String(), nullable=False),
        sa.Column('created_at', sa.String(27), nullable=False),
        sa.Column('lender_id', sa.String(), nullable=False),
        sa.Column('id', sa.String(), nullable=False),
        sa.CheckConstraint("currency = 'INR'", name='ck_loan_currency'),
        sa.CheckConstraint("typeof(emi_paise) = 'integer' AND emi_paise >= 0", name='ck_emi_paise_minimum'),
        sa.CheckConstraint("typeof(principal_paise) = 'integer' AND principal_paise >= 0", name='ck_principal_paise_minimum'),
        sa.ForeignKeyConstraint(['lender_id', 'borrower_id'], ['borrowers.lender_id', 'borrowers.id'], ondelete='RESTRICT'),
        sa.ForeignKeyConstraint(['lender_id', 'branch_id'], ['branches.lender_id', 'branches.id'], ondelete='RESTRICT'),
        sa.ForeignKeyConstraint(['lender_id'], ['lenders.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('lender_id', 'account_ref'),
        sa.UniqueConstraint('lender_id', 'id')
    )
    with op.batch_alter_table('loan_accounts', schema=None) as batch_op:
        batch_op.create_index(batch_op.f('ix_loan_accounts_borrower_id'), ['borrower_id'], unique=False)
        batch_op.create_index(batch_op.f('ix_loan_accounts_branch_id'), ['branch_id'], unique=False)

    op.create_table('users',
        sa.Column('staff_ref', sa.String(), nullable=False),
        sa.Column('display_name', sa.String(), nullable=False),
        sa.Column('role', sa.String(), nullable=False),
        sa.Column('branch_id', sa.String(), nullable=True),
        sa.Column('manager_id', sa.String(), nullable=True),
        sa.Column('active', sa.Boolean(create_constraint=True), nullable=False),
        sa.Column('lender_id', sa.String(), nullable=False),
        sa.Column('id', sa.String(), nullable=False),
        sa.CheckConstraint("role IN ('agent','manager_l2','manager_l1','executive')", name='ck_user_role'),
        sa.CheckConstraint("role NOT IN ('agent','manager_l2') OR branch_id IS NOT NULL", name='ck_branch_scope'),
        sa.CheckConstraint('manager_id != id', name='ck_manager_not_self'),
        sa.ForeignKeyConstraint(['lender_id', 'branch_id'], ['branches.lender_id', 'branches.id'], ondelete='RESTRICT'),
        sa.ForeignKeyConstraint(['lender_id', 'manager_id'], ['users.lender_id', 'users.id'], ondelete='RESTRICT'),
        sa.ForeignKeyConstraint(['lender_id'], ['lenders.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('lender_id', 'id'),
        sa.UniqueConstraint('lender_id', 'staff_ref')
    )
    with op.batch_alter_table('users', schema=None) as batch_op:
        batch_op.create_index(batch_op.f('ix_users_branch_id'), ['branch_id'], unique=False)
        batch_op.create_index(batch_op.f('ix_users_manager_id'), ['manager_id'], unique=False)

    op.create_table('agent_profiles',
        sa.Column('user_id', sa.String(), nullable=False),
        sa.Column('capacity', sa.Integer(), nullable=True),
        sa.Column('lender_id', sa.String(), nullable=False),
        sa.Column('id', sa.String(), nullable=False),
        sa.CheckConstraint("capacity IS NULL OR (typeof(capacity) = 'integer' AND capacity >= 0)", name='ck_capacity'),
        sa.ForeignKeyConstraint(['lender_id', 'user_id'], ['users.lender_id', 'users.id'], ondelete='RESTRICT'),
        sa.ForeignKeyConstraint(['lender_id'], ['lenders.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('lender_id', 'id'),
        sa.UniqueConstraint('user_id')
    )
    op.create_table('recovery_cases',
        sa.Column('loan_id', sa.String(), nullable=False),
        sa.Column('opened_at', sa.String(27), nullable=False),
        sa.Column('updated_at', sa.String(27), nullable=False),
        sa.Column('channel', sa.String(), nullable=False),
        sa.Column('lender_id', sa.String(), nullable=False),
        sa.Column('id', sa.String(), nullable=False),
        sa.CheckConstraint("channel IN ('undecided','field','digital')", name='ck_case_channel'),
        sa.CheckConstraint('updated_at >= opened_at', name='ck_case_time'),
        sa.ForeignKeyConstraint(['lender_id', 'loan_id'], ['loan_accounts.lender_id', 'loan_accounts.id'], ondelete='RESTRICT'),
        sa.ForeignKeyConstraint(['lender_id'], ['lenders.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('lender_id', 'id'),
        sa.UniqueConstraint('loan_id')
    )
    op.create_table('assignments',
        sa.Column('case_id', sa.String(), nullable=False),
        sa.Column('agent_id', sa.String(), nullable=False),
        sa.Column('assigned_by', sa.String(), nullable=False),
        sa.Column('started_at', sa.String(27), nullable=False),
        sa.Column('ended_at', sa.String(27), nullable=True),
        sa.Column('reason_code', sa.String(), nullable=False),
        sa.Column('lender_id', sa.String(), nullable=False),
        sa.Column('id', sa.String(), nullable=False),
        sa.CheckConstraint('ended_at >= started_at', name='ck_assignment_time'),
        sa.ForeignKeyConstraint(['lender_id', 'agent_id'], ['agent_profiles.lender_id', 'agent_profiles.id'], ondelete='RESTRICT'),
        sa.ForeignKeyConstraint(['lender_id', 'assigned_by'], ['users.lender_id', 'users.id'], ondelete='RESTRICT'),
        sa.ForeignKeyConstraint(['lender_id', 'case_id'], ['recovery_cases.lender_id', 'recovery_cases.id'], ondelete='RESTRICT'),
        sa.ForeignKeyConstraint(['lender_id'], ['lenders.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('lender_id', 'id')
    )
    with op.batch_alter_table('assignments', schema=None) as batch_op:
        batch_op.create_index('ix_assignment_agent_start', ['agent_id', 'started_at'], unique=False)
        batch_op.create_index(batch_op.f('ix_assignments_assigned_by'), ['assigned_by'], unique=False)
        batch_op.create_index(batch_op.f('ix_assignments_case_id'), ['case_id'], unique=False)
        batch_op.create_index('uq_assignment_active_case', ['case_id'], unique=True, sqlite_where=sa.text('ended_at IS NULL'))

    op.create_table('audit_logs',
        sa.Column('case_id', sa.String(), nullable=True),
        sa.Column('actor_id', sa.String(), nullable=True),
        sa.Column('actor_kind', sa.String(), nullable=False),
        sa.Column('action', sa.String(), nullable=False),
        sa.Column('occurred_at', sa.String(27), nullable=False),
        sa.Column('target_type', sa.String(), nullable=False),
        sa.Column('target_id', sa.String(), nullable=False),
        sa.Column('request_ref', sa.String(), nullable=True),
        sa.Column('safe_details', sa.JSON(), nullable=False),
        sa.Column('lender_id', sa.String(), nullable=False),
        sa.Column('id', sa.String(), nullable=False),
        sa.CheckConstraint("(actor_kind = 'user' AND actor_id IS NOT NULL) OR (actor_kind = 'system' AND actor_id IS NULL)", name='ck_audit_actor'),
        sa.CheckConstraint("json_type(safe_details) = 'object'", name='ck_audit_details'),
        sa.ForeignKeyConstraint(['lender_id', 'actor_id'], ['users.lender_id', 'users.id'], ondelete='RESTRICT'),
        sa.ForeignKeyConstraint(['lender_id', 'case_id'], ['recovery_cases.lender_id', 'recovery_cases.id'], ondelete='RESTRICT'),
        sa.ForeignKeyConstraint(['lender_id'], ['lenders.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('lender_id', 'id')
    )
    with op.batch_alter_table('audit_logs', schema=None) as batch_op:
        batch_op.create_index('ix_audit_case_time', ['case_id', 'occurred_at'], unique=False)
        batch_op.create_index(batch_op.f('ix_audit_logs_actor_id'), ['actor_id'], unique=False)
        batch_op.create_index('ix_audit_request', ['lender_id', 'request_ref'], unique=False)

    op.create_table('episodes',
        sa.Column('case_id', sa.String(), nullable=False),
        sa.Column('overdue_since', sa.Date(), nullable=False),
        sa.Column('intake_at', sa.String(27), nullable=False),
        sa.Column('opening_overdue_paise', sa.BigInteger(), nullable=False),
        sa.Column('missed_emis', sa.Integer(), nullable=False),
        sa.Column('next_followup_on', sa.Date(), nullable=True),
        sa.Column('resolved_at', sa.String(27), nullable=True),
        sa.Column('lender_id', sa.String(), nullable=False),
        sa.Column('id', sa.String(), nullable=False),
        sa.CheckConstraint("typeof(missed_emis) = 'integer' AND missed_emis >= 0", name='ck_missed_emis_minimum'),
        sa.CheckConstraint("typeof(opening_overdue_paise) = 'integer' AND opening_overdue_paise >= 1", name='ck_opening_overdue_paise_minimum'),
        sa.CheckConstraint('resolved_at >= intake_at', name='ck_episode_time'),
        sa.ForeignKeyConstraint(['lender_id', 'case_id'], ['recovery_cases.lender_id', 'recovery_cases.id'], ondelete='RESTRICT'),
        sa.ForeignKeyConstraint(['lender_id'], ['lenders.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('case_id', 'overdue_since'),
        sa.UniqueConstraint('lender_id', 'id')
    )
    with op.batch_alter_table('episodes', schema=None) as batch_op:
        batch_op.create_index('ix_episode_intake', ['lender_id', 'intake_at'], unique=False)
        batch_op.create_index('uq_episode_open_case', ['case_id'], unique=True, sqlite_where=sa.text('resolved_at IS NULL'))

    op.create_table('field_visits',
        sa.Column('episode_id', sa.String(), nullable=False),
        sa.Column('agent_id', sa.String(), nullable=False),
        sa.Column('occurred_at', sa.String(27), nullable=False),
        sa.Column('received_at', sa.String(27), nullable=False),
        sa.Column('latitude', sa.Double(), nullable=True),
        sa.Column('longitude', sa.Double(), nullable=True),
        sa.Column('accuracy_m', sa.Double(), nullable=True),
        sa.Column('outcome_code', sa.String(), nullable=False),
        sa.Column('offline_id', sa.String(), nullable=True),
        sa.Column('lender_id', sa.String(), nullable=False),
        sa.Column('id', sa.String(), nullable=False),
        sa.CheckConstraint("accuracy_m IS NULL OR (typeof(accuracy_m) IN ('integer','real') AND accuracy_m >= 0)", name='ck_accuracy'),
        sa.CheckConstraint('(latitude IS NULL) = (longitude IS NULL)', name='ck_visit_coordinate_pair'),
        sa.CheckConstraint('latitude BETWEEN -90 AND 90 AND longitude BETWEEN -180 AND 180', name='ck_visit_coordinates'),
        sa.ForeignKeyConstraint(['lender_id', 'agent_id'], ['agent_profiles.lender_id', 'agent_profiles.id'], ondelete='RESTRICT'),
        sa.ForeignKeyConstraint(['lender_id', 'episode_id'], ['episodes.lender_id', 'episodes.id'], ondelete='RESTRICT'),
        sa.ForeignKeyConstraint(['lender_id'], ['lenders.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('agent_id', 'offline_id'),
        sa.UniqueConstraint('episode_id', 'id'),
        sa.UniqueConstraint('lender_id', 'id')
    )
    with op.batch_alter_table('field_visits', schema=None) as batch_op:
        batch_op.create_index('ix_visit_episode_time', ['episode_id', 'occurred_at'], unique=False)

    op.create_table('payments',
        sa.Column('episode_id', sa.String(), nullable=False),
        sa.Column('amount_paise', sa.BigInteger(), nullable=False),
        sa.Column('currency', sa.String(), nullable=False),
        sa.Column('status', sa.String(), nullable=False),
        sa.Column('provider', sa.String(), nullable=False),
        sa.Column('provider_tx_ref', sa.String(), nullable=True),
        sa.Column('request_key', sa.String(), nullable=False),
        sa.Column('initiated_at', sa.String(27), nullable=False),
        sa.Column('verified_at', sa.String(27), nullable=True),
        sa.Column('synthetic', sa.Boolean(create_constraint=True), nullable=False),
        sa.Column('lender_id', sa.String(), nullable=False),
        sa.Column('id', sa.String(), nullable=False),
        sa.CheckConstraint("(status IN ('pending','failed') AND verified_at IS NULL) OR (status = 'confirmed' AND verified_at IS NOT NULL AND verified_at >= initiated_at AND provider_tx_ref IS NOT NULL AND length(trim(provider_tx_ref)) > 0)", name='ck_payment_state'),
        sa.CheckConstraint("currency = 'INR'", name='ck_payment_currency'),
        sa.CheckConstraint("typeof(amount_paise) = 'integer' AND amount_paise >= 1", name='ck_amount_paise_minimum'),
        sa.ForeignKeyConstraint(['lender_id', 'episode_id'], ['episodes.lender_id', 'episodes.id'], ondelete='RESTRICT'),
        sa.ForeignKeyConstraint(['lender_id'], ['lenders.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('lender_id', 'id'),
        sa.UniqueConstraint('lender_id', 'provider', 'provider_tx_ref'),
        sa.UniqueConstraint('lender_id', 'request_key')
    )
    with op.batch_alter_table('payments', schema=None) as batch_op:
        batch_op.create_index('ix_payment_episode_verified', ['episode_id', 'verified_at'], unique=False)

    op.create_table('promises',
        sa.Column('episode_id', sa.String(), nullable=False),
        sa.Column('owner_id', sa.String(), nullable=False),
        sa.Column('amount_paise', sa.BigInteger(), nullable=False),
        sa.Column('due_on', sa.Date(), nullable=False),
        sa.Column('created_at', sa.String(27), nullable=False),
        sa.Column('status', sa.String(), nullable=False),
        sa.Column('status_at', sa.String(27), nullable=False),
        sa.Column('lender_id', sa.String(), nullable=False),
        sa.Column('id', sa.String(), nullable=False),
        sa.CheckConstraint("status IN ('upcoming','fulfilled','broken','cancelled')", name='ck_promise_status'),
        sa.CheckConstraint("typeof(amount_paise) = 'integer' AND amount_paise >= 1", name='ck_amount_paise_minimum'),
        sa.CheckConstraint('status_at >= created_at', name='ck_promise_time'),
        sa.ForeignKeyConstraint(['lender_id', 'episode_id'], ['episodes.lender_id', 'episodes.id'], ondelete='RESTRICT'),
        sa.ForeignKeyConstraint(['lender_id', 'owner_id'], ['users.lender_id', 'users.id'], ondelete='RESTRICT'),
        sa.ForeignKeyConstraint(['lender_id'], ['lenders.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('lender_id', 'id')
    )
    with op.batch_alter_table('promises', schema=None) as batch_op:
        batch_op.create_index('ix_promise_episode_due', ['episode_id', 'due_on'], unique=False)
        batch_op.create_index('ix_promise_owner_status', ['owner_id', 'status'], unique=False)

    op.create_table('risk_assessments',
        sa.Column('episode_id', sa.String(), nullable=False),
        sa.Column('assessed_at', sa.String(27), nullable=False),
        sa.Column('score', sa.Integer(), nullable=False),
        sa.Column('category', sa.String(), nullable=False),
        sa.Column('reasons', sa.JSON(), nullable=False),
        sa.Column('method_version', sa.String(), nullable=False),
        sa.Column('synthetic', sa.Boolean(create_constraint=True), nullable=False),
        sa.Column('lender_id', sa.String(), nullable=False),
        sa.Column('id', sa.String(), nullable=False),
        sa.CheckConstraint("category IN ('low','medium','high')", name='ck_risk_category'),
        sa.CheckConstraint("json_type(reasons) = 'array'", name='ck_risk_reasons'),
        sa.CheckConstraint("typeof(score) = 'integer' AND score BETWEEN 0 AND 100", name='ck_risk_score'),
        sa.ForeignKeyConstraint(['lender_id', 'episode_id'], ['episodes.lender_id', 'episodes.id'], ondelete='RESTRICT'),
        sa.ForeignKeyConstraint(['lender_id'], ['lenders.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('lender_id', 'id')
    )
    with op.batch_alter_table('risk_assessments', schema=None) as batch_op:
        batch_op.create_index('ix_risk_latest', ['episode_id', 'assessed_at', 'id'], unique=False)

    op.create_table('borrower_notes',
        sa.Column('episode_id', sa.String(), nullable=False),
        sa.Column('author_id', sa.String(), nullable=False),
        sa.Column('visit_id', sa.String(), nullable=True),
        sa.Column('captured_at', sa.String(27), nullable=False),
        sa.Column('statement', sa.String(), nullable=False),
        sa.Column('language', sa.String(), nullable=False),
        sa.Column('capture_method', sa.String(), nullable=False),
        sa.Column('offline_id', sa.String(), nullable=True),
        sa.Column('lender_id', sa.String(), nullable=False),
        sa.Column('id', sa.String(), nullable=False),
        sa.CheckConstraint("capture_method IN ('typed','voice_transcript')", name='ck_note_method'),
        sa.ForeignKeyConstraint(['episode_id', 'visit_id'], ['field_visits.episode_id', 'field_visits.id'], ondelete='RESTRICT'),
        sa.ForeignKeyConstraint(['lender_id', 'author_id'], ['users.lender_id', 'users.id'], ondelete='RESTRICT'),
        sa.ForeignKeyConstraint(['lender_id', 'episode_id'], ['episodes.lender_id', 'episodes.id'], ondelete='RESTRICT'),
        sa.ForeignKeyConstraint(['lender_id'], ['lenders.id'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('author_id', 'offline_id'),
        sa.UniqueConstraint('lender_id', 'id')
    )
    with op.batch_alter_table('borrower_notes', schema=None) as batch_op:
        batch_op.create_index(batch_op.f('ix_borrower_notes_episode_id'), ['episode_id'], unique=False)
        batch_op.create_index(batch_op.f('ix_borrower_notes_visit_id'), ['visit_id'], unique=False)

    # SQLite enforces these history rules for ORM and direct SQL writers.
    for operation in ("UPDATE", "DELETE"):
        op.execute(f"""
            CREATE TRIGGER audit_block_{operation.lower()} BEFORE {operation} ON audit_logs
            BEGIN SELECT RAISE(ABORT, 'audit records are append-only'); END
        """)
    op.execute("""
        CREATE TRIGGER audit_block_replace BEFORE INSERT ON audit_logs
        WHEN EXISTS (SELECT 1 FROM audit_logs WHERE id = NEW.id)
        BEGIN SELECT RAISE(ABORT, 'audit records are append-only'); END
    """)
    op.execute("""
        CREATE TRIGGER episode_opening_immutable BEFORE UPDATE OF opening_overdue_paise ON episodes
        WHEN NEW.opening_overdue_paise != OLD.opening_overdue_paise
        BEGIN SELECT RAISE(ABORT, 'episode opening amount is immutable'); END
    """)


def downgrade() -> None:
    with op.batch_alter_table('borrower_notes', schema=None) as batch_op:
        batch_op.drop_index(batch_op.f('ix_borrower_notes_visit_id'))
        batch_op.drop_index(batch_op.f('ix_borrower_notes_episode_id'))

    op.drop_table('borrower_notes')
    with op.batch_alter_table('risk_assessments', schema=None) as batch_op:
        batch_op.drop_index('ix_risk_latest')

    op.drop_table('risk_assessments')
    with op.batch_alter_table('promises', schema=None) as batch_op:
        batch_op.drop_index('ix_promise_owner_status')
        batch_op.drop_index('ix_promise_episode_due')

    op.drop_table('promises')
    with op.batch_alter_table('payments', schema=None) as batch_op:
        batch_op.drop_index('ix_payment_episode_verified')

    op.drop_table('payments')
    with op.batch_alter_table('field_visits', schema=None) as batch_op:
        batch_op.drop_index('ix_visit_episode_time')

    op.drop_table('field_visits')
    with op.batch_alter_table('episodes', schema=None) as batch_op:
        batch_op.drop_index('uq_episode_open_case', sqlite_where=sa.text('resolved_at IS NULL'))
        batch_op.drop_index('ix_episode_intake')

    op.drop_table('episodes')
    with op.batch_alter_table('audit_logs', schema=None) as batch_op:
        batch_op.drop_index('ix_audit_request')
        batch_op.drop_index(batch_op.f('ix_audit_logs_actor_id'))
        batch_op.drop_index('ix_audit_case_time')

    op.drop_table('audit_logs')
    with op.batch_alter_table('assignments', schema=None) as batch_op:
        batch_op.drop_index('uq_assignment_active_case', sqlite_where=sa.text('ended_at IS NULL'))
        batch_op.drop_index(batch_op.f('ix_assignments_case_id'))
        batch_op.drop_index(batch_op.f('ix_assignments_assigned_by'))
        batch_op.drop_index('ix_assignment_agent_start')

    op.drop_table('assignments')
    op.drop_table('recovery_cases')
    op.drop_table('agent_profiles')
    with op.batch_alter_table('users', schema=None) as batch_op:
        batch_op.drop_index(batch_op.f('ix_users_manager_id'))
        batch_op.drop_index(batch_op.f('ix_users_branch_id'))

    # Clear the self-reference before dropping a populated staff hierarchy.
    op.execute('UPDATE users SET manager_id = NULL WHERE manager_id IS NOT NULL')
    op.drop_table('users')
    with op.batch_alter_table('loan_accounts', schema=None) as batch_op:
        batch_op.drop_index(batch_op.f('ix_loan_accounts_branch_id'))
        batch_op.drop_index(batch_op.f('ix_loan_accounts_borrower_id'))

    op.drop_table('loan_accounts')
    with op.batch_alter_table('branches', schema=None) as batch_op:
        batch_op.drop_index('ix_branches_region')

    op.drop_table('branches')
    op.drop_table('borrowers')
    op.drop_table('lenders')
