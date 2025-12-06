"""fix casino enum type

Revision ID: 006_fix_casino_enum
Revises: 005_casino_marketplace
Create Date: 2025-12-05 07:30:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = '006_fix_casino_enum'
down_revision = '005_casino_marketplace'
branch_labels = None
depends_on = None


def upgrade():
    # Create enum type for CasinoGameType
    op.execute("CREATE TYPE casinogametype AS ENUM ('wheel', 'dice', 'slot')")
    
    # Alter casino_bets.game_type column
    op.execute("""
        ALTER TABLE casino_bets 
        ALTER COLUMN game_type TYPE casinogametype 
        USING game_type::casinogametype
    """)
    
    # Alter casino_coefficients.game_type column
    op.execute("""
        ALTER TABLE casino_coefficients 
        ALTER COLUMN game_type TYPE casinogametype 
        USING game_type::casinogametype
    """)


def downgrade():
    # Revert to String type
    op.execute("""
        ALTER TABLE casino_bets 
        ALTER COLUMN game_type TYPE VARCHAR 
        USING game_type::VARCHAR
    """)
    
    op.execute("""
        ALTER TABLE casino_coefficients 
        ALTER COLUMN game_type TYPE VARCHAR 
        USING game_type::VARCHAR
    """)
    
    # Drop enum type
    op.execute("DROP TYPE IF EXISTS casinogametype")

