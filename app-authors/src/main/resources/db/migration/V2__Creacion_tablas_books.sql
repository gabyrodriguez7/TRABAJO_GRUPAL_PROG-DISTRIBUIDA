CREATE TABLE book (
    isbn    VARCHAR(255) NOT NULL,
    title   VARCHAR(255),
    price   DOUBLE PRECISION,
    version INTEGER,
    CONSTRAINT pk_book PRIMARY KEY (isbn)
);

CREATE TABLE inventory (
    book_isbn VARCHAR(255) NOT NULL,
    sold      INTEGER,
    supplied  INTEGER,
    version   INTEGER,
    CONSTRAINT pk_inventory PRIMARY KEY (book_isbn),
    CONSTRAINT fk_inventory_book FOREIGN KEY (book_isbn) REFERENCES book (isbn)
);

ALTER TABLE book_author
    ADD CONSTRAINT fk_book_author_book FOREIGN KEY (books_isbn) REFERENCES book (isbn);
