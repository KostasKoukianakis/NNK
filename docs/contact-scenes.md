# Contact scenes

`ContactView` renders the reception scene in `reception-contact-view.tsx`.

The previous clinical room is preserved as `ClinicalContactView` in
`src/components/contact/clinical-contact-view.tsx`. It retains the cardiogram,
locker, desk, chair, wall FAQ board and camera interaction, and can be imported
into another page without rebuilding the scene.

Both scenes share `ContactMessageForm` and the `ComputerTerminal` camera and
focus behavior. Passing `furniture={false}` to a terminal renders its monitor
and stand for placement on another surface.
