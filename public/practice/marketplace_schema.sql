-- Учебная база маркетплейса с рассрочкой (FinData Academy)
-- 1) Создайте базу: CREATE DATABASE findata;
-- 2) Выполните этот файл в DBeaver или psql
-- 3) Загрузите CSV (в psql из папки с файлами):
--    \copy customers FROM 'customers.csv' WITH (FORMAT csv, HEADER true)
--    \copy sellers FROM 'sellers.csv' WITH (FORMAT csv, HEADER true)
--    \copy products FROM 'products.csv' WITH (FORMAT csv, HEADER true)
--    \copy orders FROM 'orders.csv' WITH (FORMAT csv, HEADER true)
--    \copy order_items FROM 'order_items.csv' WITH (FORMAT csv, HEADER true)
--    \copy loans FROM 'loans.csv' WITH (FORMAT csv, HEADER true)
--    \copy budget FROM 'budget.csv' WITH (FORMAT csv, HEADER true)
--    В DBeaver: ПКМ по таблице → Импорт данных → CSV.

CREATE TABLE customers (
  customer_id int PRIMARY KEY,
  city text NOT NULL,
  signup_date date NOT NULL,
  channel text NOT NULL
);

CREATE TABLE sellers (
  seller_id int PRIMARY KEY,
  seller_name text NOT NULL,
  category text NOT NULL,
  city text NOT NULL
);

CREATE TABLE products (
  product_id int PRIMARY KEY,
  seller_id int NOT NULL REFERENCES sellers,
  category text NOT NULL,
  product_name text NOT NULL,
  price numeric(14,0) NOT NULL
);

CREATE TABLE orders (
  order_id int PRIMARY KEY,
  customer_id int NOT NULL REFERENCES customers,
  order_date date NOT NULL,
  status text NOT NULL,
  payment_type text NOT NULL,
  delivery_days int
);

CREATE TABLE order_items (
  order_id int NOT NULL REFERENCES orders,
  product_id int NOT NULL REFERENCES products,
  quantity int NOT NULL,
  price numeric(14,0) NOT NULL
);

CREATE TABLE loans (
  loan_id int PRIMARY KEY,
  customer_id int NOT NULL REFERENCES customers,
  issue_date date NOT NULL,
  amount numeric(14,0) NOT NULL,
  term_months int NOT NULL,
  rate numeric(5,3) NOT NULL,
  dpd int NOT NULL,
  status text NOT NULL
);

CREATE TABLE budget (
  month date NOT NULL,
  category text NOT NULL,
  plan_gmv numeric(16,0) NOT NULL
);
