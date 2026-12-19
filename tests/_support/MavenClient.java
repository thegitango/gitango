import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import org.apache.maven.repository.internal.MavenRepositorySystemUtils;
import org.codehaus.plexus.DefaultContainerConfiguration;
import org.codehaus.plexus.DefaultPlexusContainer;
import org.codehaus.plexus.PlexusConstants;
import org.eclipse.aether.RepositorySystem;
import org.eclipse.aether.artifact.DefaultArtifact;
import org.eclipse.aether.deployment.DeployRequest;
import org.eclipse.aether.repository.LocalRepository;
import org.eclipse.aether.repository.RemoteRepository;
import org.eclipse.aether.resolution.ArtifactRequest;
import org.eclipse.aether.util.repository.AuthenticationBuilder;

/**
 * Publishes and fetches packages with the libraries of an installed Maven, which its
 * deploy and dependency plugins use too. Run it with Maven's libraries:
 *
 * java -cp "lib/*:boot/*" MavenClient.java URL FOLDER deploy GROUP:ARTIFACT:VERSION POM JAR
 * java -cp "lib/*:boot/*" MavenClient.java URL FOLDER fetch GROUP:ARTIFACT:VERSION
 *
 * FOLDER is the local repository. The name and the token are in MAVEN_NAME and
 * MAVEN_TOKEN. Fetching writes the content of the JAR.
 */
public class MavenClient {
  @SuppressWarnings("deprecation")
  public static void main(String[] words) throws Exception {
    var container = new DefaultPlexusContainer(
        new DefaultContainerConfiguration()
            .setAutoWiring(true)
            .setClassPathScanning(PlexusConstants.SCANNING_INDEX));
    var system = container.lookup(RepositorySystem.class);
    var session = MavenRepositorySystemUtils.newSession();

    session.setLocalRepositoryManager(
        system.newLocalRepositoryManager(session, new LocalRepository(Path.of(words[1]))));

    var registry = new RemoteRepository.Builder("gitango", "default", words[0])
        .setAuthentication(new AuthenticationBuilder()
            .addUsername(System.getenv("MAVEN_NAME"))
            .addPassword(System.getenv("MAVEN_TOKEN"))
            .build())
        .build();
    var name = words[3].split(":");
    var jar = new DefaultArtifact(name[0], name[1], "jar", name[2]);

    if (words[2].equals("deploy")) {
      system.deploy(session, new DeployRequest()
          .setRepository(registry)
          .addArtifact(new DefaultArtifact(name[0], name[1], "pom", name[2])
              .setPath(Path.of(words[4])))
          .addArtifact(jar.setPath(Path.of(words[5]))));
    } else {
      var found = system.resolveArtifact(
          session, new ArtifactRequest(jar, List.of(registry), null));

      System.out.print(Files.readString(found.getArtifact().getPath()));
    }

    container.dispose();
  }
}
