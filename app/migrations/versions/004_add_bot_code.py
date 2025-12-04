"""Add bot_code field to verification_codes

Revision ID: 004_add_bot_code
Revises: 003_make_telegram_id_nullable
Create Date: 2025-12-03 02:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = '004_add_bot_code'
down_revision: Union[str, None] = '003_make_telegram_id_nullable'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Add bot_code column to verification_codes table
    op.add_column('verification_codes', sa.Column('bot_code', sa.String(), nullable=True))
    op.create_index(op.f('ix_verification_codes_bot_code'), 'verification_codes', ['bot_code'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_verification_codes_bot_code'), table_name='verification_codes')
    op.drop_column('verification_codes', 'bot_code')

