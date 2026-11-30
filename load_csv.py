import os
import csv
from flask import Flask
from dotenv import load_dotenv
from sqlalchemy.engine import URL
from extensions import db

from MODELS.customer import Customer
from MODELS.product import Product
from MODELS.inventory import Inventory
from MODELS.order import Order
from MODELS.rider import Rider
from MODELS.delivery import Delivery

load_dotenv()

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = URL.create(
    drivername="mysql+pymysql",
    username=os.getenv("DB_USER"),
    password=os.getenv("DB_PASSWORD"),
    host=os.getenv("DB_HOST"),
    port=int(os.getenv("DB_PORT", 3306)),
    database=os.getenv("DB_NAME"),
)
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
db.init_app(app)


def read_rows(name):
    with open(name, newline="", encoding="utf-8-sig") as f:
        return list(csv.DictReader(f))


def load_data():
    customers = read_rows("customers.csv")
    products = read_rows("products.csv")
    riders = read_rows("riders.csv")
    inventory = read_rows("inventory.csv")
    orders = read_rows("orders.csv")
    deliveries = read_rows("deliveries.csv")

    # 1. customers
    for r in customers:
        db.session.add(Customer(
            cust_id=int(r["cust_id"]),
            customer_name=r["customer_name"],
            phone=r["phone"],
            email=r["email"],
            city=r["city"],
            gender=r["gender"],
            pincode=r["pincode"],
        ))

    # 2. products
    for r in products:
        db.session.add(Product(
            product_id=int(r["product_id"]),
            prod_name=r["prod_name"],
            price=float(r["price"]),
            category=r["category"],
        ))

    # 3. riders
    for r in riders:
        db.session.add(Rider(
            rider_id=int(r["rider_id"]),
            rider_name=r["rider_name"],
            phone=r["phone"],
            email=r["email"],
            city=r["city"],
        ))
    db.session.commit()

    # 4. inventory
    for r in inventory:
        db.session.add(Inventory(
            product_id=int(r["product_id"]),
            quantity_in_stock=int(r["quantity_in_stock"]),
        ))

    # 5. orders
    price_map = {int(p["product_id"]): float(p["price"]) for p in products}
    delivered_ids = {
        int(d["order_id"]) for d in deliveries
        if d["delivery_status"] == "Delivered"
    }
    assigned_ids = {int(d["order_id"]) for d in deliveries}

    for r in orders:
        oid = int(r["order_id"])
        pid = int(r["product_id"])
        qty = int(r["quantity"])
        if oid in delivered_ids:
            status = "Delivered"
        elif oid in assigned_ids:
            status = "Assigned"
        else:
            status = "Confirmed"
        db.session.add(Order(
            order_id=oid,
            cust_id=int(r["cust_id"]),
            product_id=pid,
            order_val=price_map[pid] * qty,
            quantity=qty,
            order_status=status,
        ))
    db.session.commit()

    # 6. deliveries
    for r in deliveries:
        db.session.add(Delivery(
            delivery_id=int(r["delivery_id"]),
            rider_id=int(r["rider_id"]),
            cust_id=int(r["cust_id"]),
            order_id=int(r["order_id"]),
            delivery_status=r["delivery_status"],
            payment_status=r["payment_status"],
        ))
    db.session.commit()
    print("Sara data load ho gaya")


if __name__ == "__main__":
    with app.app_context():
        if Customer.query.count() > 0 or Product.query.count() > 0:
            print("Data pehle se maujood hai, dobara load nahi kiya")
        else:
            load_data()