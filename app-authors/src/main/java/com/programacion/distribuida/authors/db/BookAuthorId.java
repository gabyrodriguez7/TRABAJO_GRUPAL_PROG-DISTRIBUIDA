package com.programacion.distribuida.authors.db;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.Getter;
import lombok.Setter;

import java.io.Serializable;

@Embeddable
@Getter
@Setter
public class BookAuthorId implements Serializable {

    @Column(name = "books_isbn")
    private String booksIsbn;
    @Column(name = "authors_id")
    private Integer authorsId;

}
