"""add casino and marketplace

Revision ID: 005_casino_marketplace
Revises: 004_add_coins
Create Date: 2025-01-04 12:30:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = '005_casino_marketplace'
down_revision = '004_add_coins'
branch_labels = None
depends_on = None


def upgrade():
    # Casino tables
    op.create_table(
        'casino_bets',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('game_type', sa.String(), nullable=False),
        sa.Column('bet_amount', sa.Integer(), nullable=False),
        sa.Column('multiplier', sa.Float(), nullable=False),
        sa.Column('win_amount', sa.Integer(), nullable=True),
        sa.Column('result', sa.String(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_casino_bets_user_id'), 'casino_bets', ['user_id'], unique=False)
    op.create_index(op.f('ix_casino_bets_id'), 'casino_bets', ['id'], unique=False)

    op.create_table(
        'casino_coefficients',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('game_type', sa.String(), nullable=False),
        sa.Column('coefficients', sa.String(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('game_type')
    )
    op.create_index(op.f('ix_casino_coefficients_id'), 'casino_coefficients', ['id'], unique=False)

    # Marketplace tables
    op.create_table(
        'marketplace_listings',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('seller_id', sa.Integer(), nullable=False),
        sa.Column('listing_type', sa.String(), nullable=False),
        sa.Column('title', sa.String(), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('price', sa.Integer(), nullable=False),
        sa.Column('token_amount', sa.Integer(), nullable=True),
        sa.Column('llm_provider', sa.String(), nullable=True),
        sa.Column('server_specs', sa.String(), nullable=True),
        sa.Column('rental_hours', sa.Integer(), nullable=True),
        sa.Column('hackathon_id', sa.Integer(), nullable=True),
        sa.Column('required_grade', sa.String(), nullable=True),
        sa.Column('required_role', sa.String(), nullable=True),
        sa.Column('status', sa.String(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['seller_id'], ['users.id'], ),
        sa.ForeignKeyConstraint(['hackathon_id'], ['hackathons.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_marketplace_listings_seller_id'), 'marketplace_listings', ['seller_id'], unique=False)
    op.create_index(op.f('ix_marketplace_listings_id'), 'marketplace_listings', ['id'], unique=False)

    op.create_table(
        'marketplace_purchases',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('listing_id', sa.Integer(), nullable=False),
        sa.Column('buyer_id', sa.Integer(), nullable=False),
        sa.Column('amount_paid', sa.Integer(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['buyer_id'], ['users.id'], ),
        sa.ForeignKeyConstraint(['listing_id'], ['marketplace_listings.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_marketplace_purchases_listing_id'), 'marketplace_purchases', ['listing_id'], unique=False)
    op.create_index(op.f('ix_marketplace_purchases_buyer_id'), 'marketplace_purchases', ['buyer_id'], unique=False)
    op.create_index(op.f('ix_marketplace_purchases_id'), 'marketplace_purchases', ['id'], unique=False)

    op.create_table(
        'coin_transactions',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('amount', sa.Integer(), nullable=False),
        sa.Column('payment_method', sa.String(), nullable=False),
        sa.Column('payment_id', sa.String(), nullable=True),
        sa.Column('status', sa.String(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_coin_transactions_user_id'), 'coin_transactions', ['user_id'], unique=False)
    op.create_index(op.f('ix_coin_transactions_id'), 'coin_transactions', ['id'], unique=False)


def downgrade():
    op.drop_index(op.f('ix_coin_transactions_id'), table_name='coin_transactions')
    op.drop_index(op.f('ix_coin_transactions_user_id'), table_name='coin_transactions')
    op.drop_table('coin_transactions')
    op.drop_index(op.f('ix_marketplace_purchases_id'), table_name='marketplace_purchases')
    op.drop_index(op.f('ix_marketplace_purchases_buyer_id'), table_name='marketplace_purchases')
    op.drop_index(op.f('ix_marketplace_purchases_listing_id'), table_name='marketplace_purchases')
    op.drop_table('marketplace_purchases')
    op.drop_index(op.f('ix_marketplace_listings_id'), table_name='marketplace_listings')
    op.drop_index(op.f('ix_marketplace_listings_seller_id'), table_name='marketplace_listings')
    op.drop_table('marketplace_listings')
    op.drop_index(op.f('ix_casino_coefficients_id'), table_name='casino_coefficients')
    op.drop_table('casino_coefficients')
    op.drop_index(op.f('ix_casino_bets_id'), table_name='casino_bets')
    op.drop_index(op.f('ix_casino_bets_user_id'), table_name='casino_bets')
    op.drop_table('casino_bets')

