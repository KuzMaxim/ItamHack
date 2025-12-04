"""add coins to users

Revision ID: 004_add_coins
Revises: 003_make_telegram_id_nullable
Create Date: 2025-01-04 12:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '004_add_coins'
down_revision = '004_add_bot_code'
branch_labels = None
depends_on = None


def upgrade():
    # Add coins column with default 10
    op.add_column('users', sa.Column('coins', sa.Integer(), nullable=False, server_default='10'))


def downgrade():
    op.drop_column('users', 'coins')

