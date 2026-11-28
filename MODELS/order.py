from extensions import db


class Order(db.Model):
    __tablename__ = "orders"   # "order" SQL ka reserved word hai

    order_id = db.Column(db.Integer, primary_key=True)
    cust_id = db.Column(db.Integer, db.ForeignKey("customers.cust_id"), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey("products.product_id"), nullable=False)
    order_val = db.Column(db.Float, nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    order_status = db.Column(db.String(20), nullable=False, default="Confirmed")

    delivery = db.relationship("Delivery", backref="order", uselist=False)