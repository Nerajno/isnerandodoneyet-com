// Lets Node's test runner load src/ directly: Node strips the types itself, and this
// adds the ".ts" that the app's extensionless imports ('./goals') leave to Vite.
import { registerHooks } from 'node:module';

registerHooks({
  resolve(specifier, context, nextResolve) {
    const bare = specifier.startsWith('.') && !/\.\w+$/.test(specifier);
    return nextResolve(bare ? `${specifier}.ts` : specifier, context);
  },
});
