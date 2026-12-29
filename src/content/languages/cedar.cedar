// Who may view, edit and delete the photos of an album
@id("The owner may do everything")
permit (principal, action, resource)
when { resource.owner == principal };

@id("Friends may view")
permit (
  principal in Group::"friends",
  action == Action::"view",
  resource
);

// A forbid policy overrides every permit policy.
@id("Private photos: the owner only")
forbid (principal, action, resource)
when { resource.private }
unless { resource.owner == principal };

@id("Deleting needs a second factor")
forbid (principal, action == Action::"delete", resource)
unless { context has mfa && context.mfa };
