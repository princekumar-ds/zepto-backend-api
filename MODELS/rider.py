from extensions import db


class Rider(db.Model):
    __tablename__ = "riders"

    rider_id = db.Column(db.Integer, primary_key=True)
    rider_name = db.Column(db.String(100), nullable=False)
    phone = db.Column(db.String(10), unique=True, nullable=False)
    city = db.Column(db.String(50), nullable=False)
    email = db.Column(db.String(120))

    deliveries = db.relationship("Delivery", backref="rider")