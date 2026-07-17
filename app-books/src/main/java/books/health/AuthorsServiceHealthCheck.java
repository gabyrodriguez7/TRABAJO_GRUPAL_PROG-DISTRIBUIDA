package books.health;

import books.clients.AuthorRestClient;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import org.eclipse.microprofile.health.HealthCheck;
import org.eclipse.microprofile.health.HealthCheckResponse;
import org.eclipse.microprofile.health.Readiness;
import org.eclipse.microprofile.rest.client.inject.RestClient;

@Readiness
@ApplicationScoped
public class AuthorsServiceHealthCheck implements HealthCheck {

    @Inject
    @RestClient
    AuthorRestClient client;

    @Override
    public HealthCheckResponse call() {
        try {
            
            client.findByBook("ping");
            return HealthCheckResponse.up("AuthorsService is available");
        } catch (Exception e) {
            return HealthCheckResponse.down("AuthorsService: DOWN");
        }
    }
}
