export async function uploadImageToCloudinary(args: {
  file: File;
  orderId: string;
}): Promise<{ public_id: string; secure_url: string }> {
  // Use a relative URL so dev/prod always hit the same origin the app is served from.
  // In dev, the Express server serves both API + Vite, and window.location.origin can be misleading
  // if the UI is accessed through a different host/port.
  const sigRes = await fetch(`/api/cloudinary/signature`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderId: args.orderId }),
  });
  if (!sigRes.ok) throw new Error("Failed to get upload signature");
  const sig = (await sigRes.json()) as {
    apiKey: string;
    cloudName: string;
    timestamp: number;
    upload_preset: string;
    folder: string;
    signature: string;
  };

  const form = new FormData();
  form.append("file", args.file);
  form.append("api_key", sig.apiKey);
  form.append("timestamp", String(sig.timestamp));
  form.append("upload_preset", sig.upload_preset);
  form.append("folder", sig.folder);
  form.append("signature", sig.signature);

  const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`, {
    method: "POST",
    body: form,
  });
  if (!uploadRes.ok) throw new Error("Cloudinary upload failed");

  const out = (await uploadRes.json()) as { public_id: string; secure_url: string };
  return { public_id: out.public_id, secure_url: out.secure_url };
}

export async function listOrderImagesFromCloudinary(args: {
  orderId: string;
}): Promise<Array<{ public_id: string; secure_url: string; width?: number; height?: number; original_filename?: string }>> {
  const r = await fetch(`/api/cloudinary/list?orderId=${encodeURIComponent(args.orderId)}`);
  if (!r.ok) throw new Error('Failed to list Cloudinary images');

  // If the backend route isn't being hit, Vite/Express can return index.html.
  // Provide a clear, actionable error instead of a JSON parse exception.
  const contentType = r.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    const text = await r.text().catch(() => '');
    throw new Error(
      `Expected JSON from /api/cloudinary/list but got '${contentType || 'unknown'}'. ` +
        `This usually means the API route isn't reachable and HTML (index.html) was returned. ` +
        `Response starts with: ${JSON.stringify(text.slice(0, 80))}`,
    );
  }

  const out = (await r.json()) as { resources: any[] };
  const resources = Array.isArray(out.resources) ? out.resources : [];
  return resources.map((x) => ({
    public_id: x.public_id,
    secure_url: x.secure_url,
    width: x.width,
    height: x.height,
    original_filename: x.original_filename
  }));
}

export async function uploadFinalPdfToCloudinary(args: {
  orderId: string;
  pdf: Blob;
  filename?: string;
}): Promise<{ public_id: string; secure_url: string }> {
  const sigRes = await fetch(`/api/cloudinary/pdf-signature`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderId: args.orderId }),
  });
  if (!sigRes.ok) throw new Error('Failed to get PDF upload signature');
  const sig = (await sigRes.json()) as {
    apiKey: string;
    cloudName: string;
    timestamp: number;
    upload_preset: string;
    folder: string;
    signature: string;
  };

  const form = new FormData();
  // Cloudinary raw upload expects file (Blob/File) and resource_type=raw.
  // Use a filename ending in .pdf so Cloudinary stores it correctly.
  const name = args.filename && args.filename.toLowerCase().endsWith('.pdf') ? args.filename : 'final.pdf';
  form.append('file', args.pdf, name);
  form.append('api_key', sig.apiKey);
  form.append('timestamp', String(sig.timestamp));
  form.append('upload_preset', sig.upload_preset);
  form.append('folder', sig.folder);
  form.append('signature', sig.signature);

  const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/raw/upload`, {
    method: 'POST',
    body: form,
  });
  if (!uploadRes.ok) {
    const text = await uploadRes.text().catch(() => '');
    throw new Error(`Cloudinary PDF upload failed: ${text || uploadRes.status}`);
  }

  const out = (await uploadRes.json()) as { public_id: string; secure_url: string };
  return { public_id: out.public_id, secure_url: out.secure_url };
}
