package com.programacion.distribuida.authors.repo;

import com.programacion.distribuida.authors.db.Author;
import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;

import java.util.List;

@ApplicationScoped
public class AuthorRepository implements PanacheRepositoryBase<Author, Integer> {

    public List<Author> findByBook(String isbn) {
        return this.find(
                "SELECT ba.author FROM BookAuthor ba WHERE ba.id.booksIsbn = ?1", isbn
        ).list();
    }
}
