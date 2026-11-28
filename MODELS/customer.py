from extensions import db


class Customer(db.Model):
    __tablename__ = "customers"

    cust_id = db.Column(db.Integer, primary_key=True)
    customer_name = db.Column(db.String(100), nullable=False)
    phone = db.Column(db.String(10), unique=True, nullable=False)
    email = db.Column(db.String(120))
    city = db.Column(db.String(50), nullable=False)
    gender = db.Column(db.String(10))
    pincode = db.Column(db.String(6))

    orders = db.relationship("Order", backref="customer")