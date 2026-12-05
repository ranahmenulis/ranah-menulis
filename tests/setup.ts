import { enableSampleContent } from "@/features/community/sample-content";
import { enableLegacyProjects } from "@/features/projects/legacy-flag";
import { setFallbackAuthGateway } from "@/features/account/auth-gateway-context";
import { memoryAuthGateway } from "@/test/memory-auth-gateway";

// Component tests render screens alone, without the app's providers.
setFallbackAuthGateway(memoryAuthGateway);

// Community screens are tested with the sample posts; the app itself has none (FB-0112-12).
enableSampleContent();

// Keep existing Antologi/Solo/Lomba/Editor/Juri tests covering dormant code paths; legacy-flag tests
// explicitly disable this flag to verify the default hidden behavior in the app.
enableLegacyProjects();
