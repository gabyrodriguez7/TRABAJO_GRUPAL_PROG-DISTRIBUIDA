package com.programacion.distribuida.authors.rest;

import com.programacion.distribuida.authors.db.Author;
import com.programacion.distribuida.authors.dtos.AuthorDto;
import com.programacion.distribuida.authors.repo.AuthorRepository;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.eclipse.microprofile.config.inject.ConfigProperty;

import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Collectors;

@Path("/authors")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@Transactional
public class AuthorRest {

    @Inject
    AuthorRepository authorRepository;

    @ConfigProperty(name = "quarkus.http.port", defaultValue = "8070")
    Integer httpPort;

    private final AtomicInteger index = new AtomicInteger(1);

    @GET
    public List<Author> getAll() {
        return authorRepository.listAll();
    }

    @GET
    @Path("/{id}")
    public Response getById(@PathParam("id") Integer id) {
        return authorRepository.findByIdOptional(id)
                .map(author -> {
                    author.setName(author.getName() + " - " + httpPort);
                    return author;
                })
                .map(Response::ok)
                .orElse(Response.status(Response.Status.NOT_FOUND))
                .build();
    }

    @GET
    @Path("/find/{isbn}")
    public Response findByBook(@PathParam("isbn") String isbn) {
        int valor = index.getAndIncrement();
        if (valor % 5 == 1 || valor % 5 == 2 || valor % 5 == 3) {
            String msg = String.format("Intento %d, generando error simulado", valor);
            System.out.println("author: " + msg);
            return Response.serverError().entity(msg).build();
        }

        List<AuthorDto> dtos = authorRepository.findByBook(isbn)
                .stream()
                .map(author -> AuthorDto.builder()
                        .id(author.getId())
                        .name(author.getName() + " - " + httpPort)
                        .build())
                .collect(Collectors.toList());

        return Response.ok(dtos).build();
    }

    @POST
    public Response create(Author author) {
        authorRepository.persist(author);
        return Response.status(Response.Status.CREATED).entity(author).build();
    }

    @PUT
    @Path("/{id}")
    public Response update(@PathParam("id") Integer id, Author author) {
        return authorRepository.findByIdOptional(id)
                .map(existing -> {
                    existing.setName(author.getName());
                    return Response.ok(existing).build();
                })
                .orElse(Response.status(Response.Status.NOT_FOUND).build());
    }

    @DELETE
    @Path("/{id}")
    public Response delete(@PathParam("id") Integer id) {
        boolean deleted = authorRepository.deleteById(id);
        if (deleted) {
            return Response.noContent().build();
        }
        return Response.status(Response.Status.NOT_FOUND).build();
    }
}
