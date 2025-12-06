"""fix marketplace enum types

Revision ID: 007_fix_marketplace_enum
Revises: 006_fix_casino_enum
Create Date: 2025-12-05 08:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = '007_fix_marketplace_enum'
down_revision = '006_fix_casino_enum'
branch_labels = None
depends_on = None


def upgrade():
    # Create enum types for marketplace
    op.execute("CREATE TYPE listingtype AS ENUM ('llm_token', 'server_rental', 'hackathon_invitation', 'other')")
    op.execute("CREATE TYPE listingstatus AS ENUM ('active', 'sold', 'cancelled')")
    
    # Alter marketplace_listings columns
    op.execute("""
        ALTER TABLE marketplace_listings 
        ALTER COLUMN listing_type TYPE listingtype 
        USING listing_type::listingtype
    """)
    
    op.execute("""
        ALTER TABLE marketplace_listings 
        ALTER COLUMN status TYPE listingstatus 
        USING status::listingstatus
    """)


def downgrade():
    # Revert to String type
    op.execute("""
        ALTER TABLE marketplace_listings 
        ALTER COLUMN listing_type TYPE VARCHAR 
        USING listing_type::VARCHAR
    """)
    
    op.execute("""
        ALTER TABLE marketplace_listings 
        ALTER COLUMN status TYPE VARCHAR 
        USING status::VARCHAR
    """)
    
    # Drop enum types
    op.execute("DROP TYPE IF EXISTS listingtype")
    op.execute("DROP TYPE IF EXISTS listingstatus")

