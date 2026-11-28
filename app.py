from flask import Flask, request,jsonify
from dotenv import load_dotenv
import math
from extensions import db
from sqlalchemy.engine import URL
from functools import wraps
from flask_jwt_extended import (
    jwt_required,
    get_jwt_identity,
    JWTManager,
    create_access_token)
from datetime import timedelta
from MODELS.customer  import Customer
from MODELS.delivery import Delivery
from MODELS.inventory import Inventory
from MODELS.order import Order
from MODELS.product import Product
from MODELS.rider import Rider
from MODELS.user import User
from werkzeug.security import generate_password_hash, check_password_hash


import os

load_dotenv()
print("DB_USER:", os.getenv("DB_USER"), "| DB_HOST:", os.getenv("DB_HOST"))

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = URL.create(
    drivername="mysql+pymysql",
    username=os.getenv("DB_USER"),
    password=os.getenv("DB_PASSWORD"),
    host=os.getenv("DB_HOST"),
    port=int(os.getenv("DB_PORT", 3306)),
    database=os.getenv("DB_NAME"),
    
   
)



app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY")



db.init_app(app)
app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY")
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(minutes=15)


jwt = JWTManager(app)


def role_required(role):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args,**kwargs):

            user_id = get_jwt_identity()
            user = db.session.get(User,user_id)


            if not user or user.role != role:
                return jsonify({"message":"access forbidden"}),403

            return fn(*args,**kwargs)
        return wrapper
    
    return decorator

with app.app_context():
    db.create_all


@app.route("/customer", methods = ['GET'])
@jwt_required()
@role_required("admin")
def get_customers():
    customers = Customer.query.all()

    return jsonify(
            [{
        "cust_id" : customer.cust_id,
        "customer_name" : customer.customer_name,
        "phone": customer.phone,
        "city": customer.city,
    }
    for customer in customers]), 200


@app.route("/customer/<int:id>",methods=['GET'])
@jwt_required()
@role_required("admin")
def get_customer(id):
    customer = db.session.get(Customer,id)

    if customer is None:
        return jsonify({"message":"customer not found"}), 404

    return jsonify({
        "customer":{
            "cust_id":customer.cust_id,
            "customer_name" : customer.customer_name,
            "phone" : customer.phone,
            "email" : customer.email,
            "city": customer.city

        }
    })

@app.route("/db_check", methods = ['GET'])
def db_check():
    try:
        with db.engine.connect() as connection:
            return jsonify({"message":"database connection successfully"}), 200

    except  Exception as error:
        return jsonify({"message":"database connection failed",
                        "error": str(error)}), 500


@app.route("/customer/<int:id>", methods = ['PUT'])
@jwt_required()
@role_required("admin")
def update_customer(id):
    customer = db.session.get(Customer,id)
    if customer is None:
        return jsonify({"message":"customer not found"}) , 404

    data = request.get_json()
    if  not data:
        return jsonify({"message":"request body is required"}) , 400


    if "customer_name" in data:
        customer.customer_name = data["customer_name"]

    if "customer_phone" in data:
        customer.phone = data["phone"]

    if "city" in data:
        customer.city = data['city']


    db.session.commit()
    return jsonify({
        "message": "customer updated successfully",
        "customer":{
            "cust_id":customer.cust_id,
            "customer_name": customer.customer_name,
            "phone" : customer.phone,
            "city" : customer.city,
        },
    }), 200



@app.route("/customer", methods = ['POST'])
@jwt_required()
@role_required("admin")
def create_customer():
    data = request.get_json()
    if not data:
        return jsonify({"message":"request body is required"}), 400


    required_fields = ['customer_name','phone', 'city']

    for field in required_fields :
        if not  data.get(field):
            return jsonify ({"message" : f"{field} in required"}) , 400

    new_customer = Customer(
        customer_name = data.get('customer_name'),
        phone = data.get('phone'),
        city = data.get('city'),

    )    

    db.session.add(new_customer)
    db.session.commit()
    return jsonify({
        "message" : "customer created successfully",
        "customer" : {
            "cust_id" : new_customer.cust_id,
            "customer_name" :  new_customer.customer_name,
            "phone" : new_customer.phone,
            "city": new_customer.city,
            "email": new_customer.email,
        }
    }), 201


@app.route("/customer/<int:id>", methods = ['DELETE'])
@jwt_required()
@role_required("admin")
def remove_customer(id):
    customer = db.session.get(Customer , id)

    if customer is None:
        return jsonify({"message": "customer not found"}), 404

    db.session.delete(customer)
    db.session.commit()

    return jsonify({"message": "Customer deleted successfully"}) , 200


@app.route("/products", methods = ['GET'])
def get_products():

    products = Product.query.all()

    return jsonify([
        {"product_id": product.product_id,
         "prod_name" : product.prod_name,
         "product_price" :float( product.price),
         "product_category" : product.category}

        for product in products]) , 200


@app.route("/products/<int:id>", methods = ['GET'])
def get_product(id):
    products = db.session.get(Product, id)

    if not products:
        return jsonify ({"message" : "product not found"}), 404

    return jsonify({
        "product_id": products.product_id,
        "prod_name" : products.prod_name,
        "price" :float( products.price),
        "category" : products.category,

    }),200

@app.route("/products", methods = ['POST'])
@jwt_required()
@role_required("admin")
def create_product():

    data = request.get_json()

    if not data:
        return jsonify({"message":"json body is required"}) , 400


    required_fields =  ["name","category"]
    for field in required_fields:
        if  field not in data or data.get(field) in None or data ["fields"] == "":
            return jsonify ({"message": f"{field} is required"}), 400

    price = data['price']

    if isinstance(price , bool)  or not isinstance(price(int, float)) or  not math.isifinite(price) or price <= 0:
        return jsonify({"error": "price must be a positive  number "}) , 400


    if Product.query.filter_by(prod_name=data['prod_name']). first():
        return jsonify({"error": "product already exists"}), 409

    product = Product(
        prod_name =data['prod_name'],
        price = price,
        category = data.get("category"),

    )    

    db.session.add(product)
    db.session.commit()
    
    return jsonify ({"message" : "product created successfully",
                    "product" : {
                    "product_id" : product.product_id,
                    "prod_name" : product.prod_name,
                    "price": float(product.price),
                    "category" : product.category,
                         
                     }}) , 201



@app.route("/products/<int:id>", methods = ['PUT'])
@jwt_required()
@role_required("admin")
def update_product(id):
    product = db.session.get(Product , id)

    if product is None:
        return jsonify({"message": "product not found"}), 404

    data = request.get_json()

    if not data:
        return jsonify ({"error": "json body is required" }), 400


    if "prod_name" in data:
        new_name = data["prod_name"]

        if isinstance [new_name, str]  or not new_name.strip():
            return jsonify({"message": "prod_name cannot be empty"}) , 400

        existing = Product.query.filter(
            Product.prod_name == data['prod_name'],
            Product.product_id != id,
        ).first()

        if existing:
            return jsonify({"error": "product already exists"}), 409

        product.prod_name = new_name


    if "price" in data:
        new_price = 'price'
        if (
            isinstance(price, bool) 
            or not isinstance(price(int,float))
            or not math.isinfinite(price)
            or price <= 0
        ):
            return jsonify ({"message": "price must be a  positive numbers "}), 400

        product.price = new_price

    if "category" in data:
        product.category = data['category']


        db.session.commit()
        return jsonify({"message": "product update successfully",
                        "product" :{
                            "product_id" : product.prod_id,
                            "prod_name" : product.prod_name,
                            "price" : product.price,
                            "category" : product.category,

                        }}), 200

    
    
@app.route("/register", methods = ['POST'])
def user_register():
    data = request.get_json(silent=True)

    if not  data or "email" not in data or "password" not in data:
        return jsonify({"message":"email,password are required"}), 400

    
    email = data.get("email")
    password = data.get("password")

    existing_user = User.query.filter_by(email=email).first()

    if existing_user :
        return jsonify ({"message": "email already registered"}), 409

    password_hash = generate_password_hash(password)

    new_user = User(email=email,password_hash=password_hash)


    db.session.add(new_user)
    db.session.commit()

    return jsonify({"message" : "user registered successfully",
                    "user":{
                        "user_id": new_user.user_id,
                        "email":new_user.email,
                        "role":new_user.role
                    }
                    }) , 201
@app.route("/login", methods = ['POST'])
def login():
    data = request.get_json(silent=True)

    if not "email" or not "password":
        return jsonify({"message" : "email or password required"}),


    email = data.get("email")
    password = data.get("password")

    user = User.query.filter_by(email=email).first()


    if not user or not check_password_hash(user.password_hash, password):
        return jsonify({"message":"invalid email or password"}), 401


    access_token = create_access_token(identity=str(user.user_id))

    return jsonify({"message": "login successful",
                    "access_token": access_token,
                    "user":{
                        "id": user.user_id,
                        "role": user.role
       }
        
        
        }), 200
 



if __name__ == "__main__":
    app.run(debug=True)
   