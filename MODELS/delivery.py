from extensions import db


class Delivery(db.Model):
    __tablename__ = "deliveries"

    delivery_id = db.Column(db.Integer, primary_key=True)
    rider_id = db.Column(db.Integer, db.ForeignKey("riders.rider_id"), nullable=False)
    cust_id = db.Column(db.Integer, db.ForeignKey("customers.cust_id"), nullable=False)
    order_id = db.Column(db.Integer, db.ForeignKey("orders.order_id"), unique=True, nullable=False)
    delivery_status = db.Column(db.String(20), nullable=False, default="Pending")
    payment_status = db.Column(db.String(20), nullable=False, default="Pending")