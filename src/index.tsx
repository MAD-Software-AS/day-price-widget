import * as React from 'react'

import App from './app/App'
import ReactDOM from 'react-dom/client'
import { createTemplate } from './template'
import setupCSSVars from './app/utils/setupCSSVars'

const WC_TAG_NAME = 'mad-widget'

// Global counter to ensure uniqueness across all widget instances
if (typeof window !== 'undefined' && !(window as any).__MAD_WIDGET_COUNTER__) {
  ;(window as any).__MAD_WIDGET_COUNTER__ = 0
}

// Module-level WeakMap to store config for each widget instance
const widgetConfigMap = new WeakMap<HTMLElement, any>()

export default function createComponent(config: any) {
  const template = createTemplate(config?.targetId)

  // Generate unique tag name for each widget instance using global counter
  const uniqueTagName = `${WC_TAG_NAME}-${++(window as any).__MAD_WIDGET_COUNTER__}`

  class MADBookingSection extends HTMLElement {
    private reactRoot: ReactDOM.Root | null = null

    connectedCallback() {
      const widgetConfig = widgetConfigMap.get(this)
      if (!widgetConfig) {
        console.error('Widget config not found')
        return
      }

      const targetElement = document.getElementById(widgetConfig.targetId)
      if (targetElement) {
        const container = document.createElement('div')
        container.classList.add('section')

        const shadowDOM = this.attachShadow({ mode: 'open' })
        // Render the template in the shadow dom
        shadowDOM.appendChild(template.content.cloneNode(true))
        shadowDOM.appendChild(container)

        // Setup CSS vars now that shadowRoot exists
        setupCSSVars(shadowDOM, widgetConfig?.cssVars)

        const root = ReactDOM.createRoot(container)
        this.reactRoot = root
        root.render(
          <React.StrictMode>
            <App
              chainId={widgetConfig.chainId}
              env={widgetConfig.env || 'prod'}
              isSection
            />
          </React.StrictMode>
        )
      } else {
        console.error(`Element with id '${widgetConfig.targetId}' not found.`)
      }
    }

    disconnectedCallback() {
      if (this.reactRoot) {
        this.reactRoot.unmount()
        this.reactRoot = null
      }
    }
  }

  class MADBookingWidgetElement extends HTMLElement {
    private reactRoot: ReactDOM.Root | null = null

    connectedCallback() {
      const widgetConfig = widgetConfigMap.get(this)
      if (!widgetConfig) {
        console.error('Widget config not found')
        return
      }

      const shadowDOM = this.attachShadow({ mode: 'open' })
      // Render the template in the shadow dom
      shadowDOM.appendChild(template.content.cloneNode(true))

      // Setup CSS vars now that shadowRoot exists
      setupCSSVars(shadowDOM, widgetConfig?.cssVars)

      shadowDOM
        .querySelector('#widget-toggle-button')
        ?.addEventListener('click', () => {
          const Container = shadowDOM.getElementById('mad-widget-container')
          if (Container) {
            if (this.reactRoot) {
              this.reactRoot.unmount()
              this.reactRoot = null
            }
            shadowDOM.getElementById('mad-widget-container')?.remove()
          } else {
            const newContainer = document.createElement('div')
            newContainer.classList.add('widget')
            newContainer.id = 'mad-widget-container'

            shadowDOM?.appendChild(newContainer)
            const root = ReactDOM.createRoot(newContainer!)

            this.reactRoot = root
            root.render(
              <React.StrictMode>
                <App
                  chainId={widgetConfig.chainId}
                  env={widgetConfig.env || 'prod'}
                />
              </React.StrictMode>
            )
          }
        })
    }

    disconnectedCallback() {
      if (this.reactRoot) {
        this.reactRoot.unmount()
        this.reactRoot = null
      }
    }
  }

  // Define the custom element with unique name
  customElements.define(
    uniqueTagName,
    config.targetId ? MADBookingSection : MADBookingWidgetElement
  )

  // create an instance of the component
  const componentInstance = document.createElement(uniqueTagName)

  // Store config in WeakMap before appending (so it's available in connectedCallback)
  widgetConfigMap.set(componentInstance, config)

  // mount the component instance in the body element
  const container = config?.targetId
    ? document.getElementById(config.targetId)
    : document.body
  container?.appendChild(componentInstance)

  return componentInstance
}
