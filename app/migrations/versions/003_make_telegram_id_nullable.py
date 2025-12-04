"""Make telegram_id nullable

Revision ID: 003_make_telegram_id_nullable
Revises: 002_add_verification_codes
Create Date: 2025-12-03 01:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = '003_make_telegram_id_nullable'
down_revision: Union[str, None] = '002_add_verification_codes'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Make telegram_id nullable in users table
    op.alter_column('users', 'telegram_id',
                    existing_type=sa.Integer(),
                    nullable=True)


def downgrade() -> None:
    # Revert telegram_id to not nullable
    # Note: This might fail if there are NULL values
    op.alter_column('users', 'telegram_id',
                    existing_type=sa.Integer(),
                    nullable=False)

