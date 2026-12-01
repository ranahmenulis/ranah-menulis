import { enableSampleContent } from "@/features/community/sample-content";
import { setFallbackAuthGateway } from "@/features/account/auth-gateway-context";
import { memoryAuthGateway } from "@/test/memory-auth-gateway";

// Component tests render screens alone, without the app's providers.
setFallbackAuthGateway(memoryAuthGateway);

// Community screens are tested with the sample posts; the app itself has none (FB-0112-12).
enableSampleContent();
