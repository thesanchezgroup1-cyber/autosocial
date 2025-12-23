export function FacebookUsageNotice() {
  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
      <p className="font-semibold mb-1">
        How AutoSocial Uses Facebook
      </p>

      <ul className="list-disc ml-5 space-y-1 text-blue-700">
        <li>Connect Facebook Pages owned by the user</li>
        <li>Allow drafting and scheduling of Page posts</li>
        <li>Store content securely until publishing is approved</li>
        <li>Publish posts only after Meta approval</li>
      </ul>

      <p className="mt-2 text-xs text-blue-600 italic">
        AutoSocial never posts content without explicit user action.
      </p>
    </div>
  );
}
