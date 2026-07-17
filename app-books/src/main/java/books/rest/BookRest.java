package books.rest;

import books.clients.AuthorRestClient;
import books.db.Book;
import books.dtos.BookDto;
import books.repo.BookRepository;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.UriBuilder;
import org.eclipse.microprofile.rest.client.inject.RestClient;

import java.util.List;
import java.util.stream.Collectors;

@Path("/books")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@Transactional
public class BookRest {

    @Inject
    BookRepository bookRepository;

    @Inject
    @RestClient
    AuthorRestClient authorRestClient;

    @GET
    public List<BookDto> findAll() {
        return bookRepository.streamAll()
                .map(book -> {
                    var authors = authorRestClient.findByBook(book.getIsbn());
                    return BookDto.builder()
                            .isbn(book.getIsbn())
                            .title(book.getTitle())
                            .price(book.getPrice())
                            .authors(authors)
                            .inventorySold(book.getInventory() != null ? book.getInventory().getSold() : 0)
                            .inventorySupplied(book.getInventory() != null ? book.getInventory().getSupplied() : 0)
                            .build();
                })
                .collect(Collectors.toList());
    }

    @GET
    @Path("/{isbn}")
    public Response findByIsbn(@PathParam("isbn") String isbn) {
        return bookRepository.findByIdOptional(isbn)
                .map(book -> {
                    var authors = authorRestClient.findByBook(isbn);
                    BookDto dto = BookDto.builder()
                            .isbn(book.getIsbn())
                            .title(book.getTitle())
                            .price(book.getPrice())
                            .authors(authors)
                            .inventorySold(book.getInventory() != null ? book.getInventory().getSold() : 0)
                            .inventorySupplied(book.getInventory() != null ? book.getInventory().getSupplied() : 0)
                            .build();
                    return Response.ok(dto).build();
                })
                .orElse(Response.status(Response.Status.NOT_FOUND).build());
    }

    @POST
    public Response create(Book book) {
        bookRepository.persist(book);
        var uri = UriBuilder.fromResource(BookRest.class)
                .path(book.getIsbn())
                .build();
        return Response.created(uri).entity(book).build();
    }

    @PUT
    @Path("/{isbn}")
    public Response update(@PathParam("isbn") String isbn, Book book) {
        return bookRepository.findByIdOptional(isbn)
                .map(existing -> {
                    existing.setTitle(book.getTitle());
                    existing.setPrice(book.getPrice());
                    existing.setVersion(book.getVersion());
                    return Response.ok(existing).build();
                })
                .orElse(Response.status(Response.Status.NOT_FOUND).build());
    }

    @DELETE
    @Path("/{isbn}")
    public Response delete(@PathParam("isbn") String isbn) {
        boolean deleted = bookRepository.deleteById(isbn);
        if (deleted) {
            return Response.noContent().build();
        }
        return Response.status(Response.Status.NOT_FOUND).build();
    }
}
