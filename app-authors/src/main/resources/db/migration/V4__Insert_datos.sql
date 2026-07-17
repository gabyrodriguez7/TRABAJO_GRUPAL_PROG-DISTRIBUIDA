-- Autores
INSERT INTO author (name) VALUES ('Gabriel Garcia Marquez');
INSERT INTO author (name) VALUES ('Isabel Allende');
INSERT INTO author (name) VALUES ('Mario Vargas Llosa');
INSERT INTO author (name) VALUES ('Julio Cortazar');
INSERT INTO author (name) VALUES ('Jorge Luis Borges');

-- Libros
INSERT INTO book (isbn, title, price, version) VALUES ('978-0-307-47472-8', 'Cien Años de Soledad', 15.99, 1);
INSERT INTO book (isbn, title, price, version) VALUES ('978-0-553-27391-5', 'La Casa de los Espíritus', 12.50, 1);
INSERT INTO book (isbn, title, price, version) VALUES ('978-84-204-7183-9', 'La Ciudad y los Perros', 14.00, 1);
INSERT INTO book (isbn, title, price, version) VALUES ('978-84-376-0457-2', 'Rayuela', 18.99, 1);
INSERT INTO book (isbn, title, price, version) VALUES ('978-0-307-95092-5', 'Ficciones', 11.99, 1);

-- Inventario
INSERT INTO inventory (book_isbn, sold, supplied, version) VALUES ('978-0-307-47472-8', 500, 1000, 1);
INSERT INTO inventory (book_isbn, sold, supplied, version) VALUES ('978-0-553-27391-5', 300, 500, 1);
INSERT INTO inventory (book_isbn, sold, supplied, version) VALUES ('978-84-204-7183-9', 200, 400, 1);
INSERT INTO inventory (book_isbn, sold, supplied, version) VALUES ('978-84-376-0457-2', 150, 300, 1);
INSERT INTO inventory (book_isbn, sold, supplied, version) VALUES ('978-0-307-95092-5', 400, 800, 1);

-- Autores - Libros
INSERT INTO book_author (books_isbn, authors_id) VALUES ('978-0-307-47472-8', 1);
INSERT INTO book_author (books_isbn, authors_id) VALUES ('978-0-553-27391-5', 2);
INSERT INTO book_author (books_isbn, authors_id) VALUES ('978-84-204-7183-9', 3);
INSERT INTO book_author (books_isbn, authors_id) VALUES ('978-84-376-0457-2', 4);
INSERT INTO book_author (books_isbn, authors_id) VALUES ('978-0-307-95092-5', 5);

-- Customers
INSERT INTO customer (first_name, last_name, email, phone, address) VALUES ('Juan', 'Perez', 'juan.perez@example.com', '0991234567', 'Av. 10 de Agosto');
INSERT INTO customer (first_name, last_name, email, phone, address) VALUES ('Maria', 'Gomez', 'maria.gomez@example.com', '0992345678', 'Av. Amazonas');
INSERT INTO customer (first_name, last_name, email, phone, address) VALUES ('Carlos', 'Ruiz', 'carlos.ruiz@example.com', '0993456789', 'Av. 6 de Diciembre');
INSERT INTO customer (first_name, last_name, email, phone, address) VALUES ('Ana', 'Lopez', 'ana.lopez@example.com', '0994567890', 'Av. Patria');
INSERT INTO customer (first_name, last_name, email, phone, address) VALUES ('Luis', 'Torres', 'luis.torres@example.com', '0995678901', 'Av. Orellana');
