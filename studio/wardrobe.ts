import { wardrobe, type Item } from '../library/catalog.ts'

// O editor, a galeria e os links compartilham as chaves do figurino do GLB.
export function costumeControls(
  panel: HTMLElement,
  item: Item,
  items: Item[],
  wear: string[] | undefined,
  change: (selected: string[]) => void,
) {
  const mounts = wardrobe(item, items)
  panel.hidden = !mounts.length
  panel.replaceChildren(
    ...mounts.map(({ key, label }) => {
      const row = document.createElement('label')
      const check = document.createElement('input')
      check.type = 'checkbox'
      check.value = key
      check.checked = !!label && (wear?.includes(key) ?? true)
      check.disabled = !label
      row.append(label ?? key, check)
      check.onchange = () =>
        change(Array.from(panel.querySelectorAll<HTMLInputElement>('input:checked'), el => el.value))
      return row
    }),
  )
}
